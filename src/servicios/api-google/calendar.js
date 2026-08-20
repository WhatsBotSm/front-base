const validate = { token: false, clientOAuth2: null };
// const process = require("process");
const { google } = require("googleapis");
let uuid = require("uuid");
const moment = require("moment-timezone");
const timeZone = "America/Mexico_City";
const SCOPES = ["https://www.googleapis.com/auth/calendar"];
const { OAuth2Client } = require("google-auth-library");

const environment = process.env.NODE_ENV || "local";
const nameAppBot = global.gConfig?.NAMEAPPBOT || process.env.NAMEAPPBOT || "";
const credsCalendar = require("./web-agenda-whatsbotsm.json");
const configBot = require("../../../dao/configbot");

/**
 * Reads previously authorized credentials from the save file.
 *
 * @return {Promise<OAuth2Client|null>}
 */
const loadSavedCredentialsIfExist = async (refesh_token_google) => {
  try {
    // const content = await fs.readFile(TOKEN_PATH);
    const credentials = JSON.parse(refesh_token_google);
    return google.auth.fromJSON(credentials);
  } catch (err) {
    return null;
  }
};

/**
 * Serializes credentials to a file compatible with GoogleAUth.fromJSON.
 *
 * @param {OAuth2Client} client
 * @return {Promise<void>}
 */
const saveCredentials = async (client) => {
  // console.log(":::::::::::::::: saveCredentials ::::::::::::::::", client);
  // const content = await fs.readFile(CREDENTIALS_PATH);
  const keys = { ...credsCalendar };
  const key = keys.installed || keys.web;
  const payload = JSON.stringify({
    type: "authorized_user",
    client_id: key.client_id,
    client_secret: key.client_secret,
    refresh_token: client.credentials.refresh_token,
  });
  await configBot.setTokenGoogle(payload);
  // await fs.writeFile(TOKEN_PATH, payload);
};

/**
 * Load or request or authorization to call APIs.
 *
 */
const authorize = async (code) => {
  let client = null;
  if (code) {
    await configBot.setCodeGoogle(code);
  }
  let [{ refesh_token_google, cnf_code_g }] = await configBot.getConfigBot(true);
  if (!refesh_token_google || !cnf_code_g) {
    return client;
  }
  client = await loadSavedCredentialsIfExist(refesh_token_google);
  if (client) {
    validate.token = true;
    return client;
  }
  client = await getAuthenticatedClient(cnf_code_g);
  if (client?.credentials) {
    // console.log(":::::::::::::::: AuthGoogle ::::::::::::::::");
    validate.token = true;
    await saveCredentials(client);
  }
  return client;
};

const validaToken = async () => {
  let [{ refesh_token_google, cnf_code_g }] = await configBot.getConfigBot(true);
  return Boolean(refesh_token_google && cnf_code_g);
};

function getAuthorizationURL() {
  return new Promise((resolve, reject) => {
    let url_redirect =
      environment === "local"
        ? credsCalendar.web.redirect_uris[0]
        : credsCalendar.web.redirect_uris[1];
    // console.log("getAuthorizationURL")
    // create an oAuth client to authorize the API call.  Secrets are kept in a `keys.json` file,
    // which should be downloaded from the Google Developers Console.
    const oAuth2Client = new google.auth.OAuth2(
      credsCalendar.web.client_id,
      credsCalendar.web.client_secret,
      url_redirect,
    ); //new OAuth2Client(

    // Generate the url that will be used for the consent dialog.
    const authorizeUrl = oAuth2Client.generateAuthUrl({
      access_type: "offline",
      scope: SCOPES[0],
    });
    validate.clientOAuth2 = oAuth2Client;

    resolve(authorizeUrl);
  });
}

function getAuthenticatedClient(code) {
  // console.log("getAuthenticatedClient")
  if (code) {
    return new Promise((resolve, reject) => {
      // Now that we have the code, use that to acquire tokens.
      validate.clientOAuth2
        .getToken(code)
        .then((r) => {
          // Make sure to set the credentials on the OAuth2 client.
          validate.clientOAuth2.setCredentials(r.tokens);
          // console.info('Tokens acquired.');
          resolve(validate.clientOAuth2);
        })
        .catch(reject);
    });
  }
  return null;
}

/**
 * Lists the next 10 events on the user's primary calendar.
 * @param {google.auth.OAuth2} auth An authorized OAuth2 client.
 */
const listEvents = async (rangeDate, idbot) => {
  let auth = await authorize();
  // console.log("listEvents: " + rangeDate);
  let events = [];
  if (auth) {
    const calendar = google.calendar({ version: "v3", auth });
    let min = moment(rangeDate[0]).format(); //.add(-5, 'h')
    let max = moment(rangeDate[1]).format(); //.add(-5, 'h')

    const res = await calendar.events.list({
      calendarId: "primary",
      timeMin: min,
      timeMax: max,
      maxResults: 80,
      singleEvents: true,
      orderBy: "startTime",
    });
    events = res.data.items;
    if (!events || events.length === 0) {
      console.log("No hay eventos en Google.");
      return [];
    }
    events.forEach((e) => {
      e.attendees = e.attendees?.filter((a) => !a.organizer).map((a) => a.email);
    });
    events = events.map((event) => ({
      id: 0,
      idbot: idbot,
      uuidgl: event.id,
      created: event.created,
      updated: event.updated,
      status: event.status,
      title: event.summary,
      location: event.location,
      email: event.attendees?.join(","),
      starttime: event.start.dateTime,
      endtime: event.end.dateTime,
      linkMeet: event.hangoutLink,
    }));
  }
  return events;
};

const createEvent = async (event) => {
  let auth = await authorize();
  const calendar = google.calendar({ version: "v3", auth });
  event.starttime = moment(event.starttime).add(6, "h").tz(timeZone).format();
  event.endtime = moment(event.endtime).add(6, "h").tz(timeZone).format();
  // console.log(":::: calendar :::: ", event);

  let eventOr = { ...event };
  let message = "";
  let description = "";
  switch (event.status) {
    case "tentative":
      message = "";
      description =
        "Por favor espera a que tu cita sea confirmada. \nPodras ver la actualización en tu calendario y además te avisaremos directamente por whatsapp sobre el estatus de tu cita. \nSaludos.!";
      break;
    case "confirmed":
      message = "";
      description = "Tu cita ha sido CONFIRMADA. \n Nos vemos pronto.!";
      break;
    case "cancelled":
      message = "";
      description = "Tu cita ha sido CANCELADA.";
      break;
    default:
      description = "";
      break;
  }
  let titleTemp = `${message} ${event.title}`;
  event = {
    summary: titleTemp,
    description: description,
    location: event.location,
    start: {
      dateTime: event.starttime,
      timeZone: "America/Mexico_City",
    },
    end: {
      dateTime: event.endtime,
      timeZone: "America/Mexico_City",
    },
    status: event.status,
    conferenceData: {
      createRequest: {
        requestId: uuid.v1(),
        conferenceSolutionKey: { type: "hangoutsMeet" },
      },
    },
    guestsCanInviteOthers: false,
    visibility: "private", //public
    reminders: {
      useDefault: false,
      overrides: [
        //{ method: 'email', 'minutes': 24 * 60 },
        { method: "popup", minutes: 10 },
      ],
    },
  };

  if (eventOr.email) {
    event["attendees"] = [{ email: eventOr.email }];
  }

  const peticion = {
    conferenceDataVersion: 1,
    calendarId: "primary",
    resource: event,
  };

  if (eventOr.email) {
    peticion["sendUpdates"] = "all";
  }

  return await calendar.events.insert(peticion);
};

module.exports = {
  listEvents,
  createEvent,
  getAuthorizationURL,
  authorize,
  validate,
  validaToken,
};

// const test = async() => {
//     let evts = await listEvents(['2023-04-03 08:00:00', '2023-04-07 22:00:00']);
//     console.log(evts);
// }
// test();

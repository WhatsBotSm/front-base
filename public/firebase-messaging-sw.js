self.addEventListener("push", function (event) {
  let data = {};
  try {
    data = event.data.json();
  } catch (e) {
    data = {
      notification: {
        title: "Notificación",
        body: "Mensaje por defecto",
      },
    };
  }

  const notificationOptions = {
    body: data.notification.body || "mensaje",
    icon: "logo.png",
  };

  event.waitUntil(
    self.registration.showNotification(
      data.notification.title || "Notificación",
      notificationOptions,
    ),
  );
});

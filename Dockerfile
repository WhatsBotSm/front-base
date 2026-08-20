FROM node:20-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm i
COPY --chmod=777 . ./
#COPY ./.env.dev ./.env
#RUN npm run build
#RUN ls -l /app/dist

#FROM nginx:alpine-slim
#COPY --from=build /app/dist /usr/share/nginx/html
#COPY nginx.conf /etc/nginx/nginx.conf
#VOLUME /etc/nginx
#VOLUME /usr/share/nginx/html
#EXPOSE 80
#
CMD ["npm", "run", "build"]

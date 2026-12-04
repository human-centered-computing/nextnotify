FROM node:24.16.0-alpine
WORKDIR /app
COPY --chown=node:node package.json ./
COPY --chown=node:node service ./service
RUN mkdir /data && chown node:node /data
USER node
EXPOSE 8098
CMD ["node", "service/server.mjs"]

FROM node:22-bookworm-slim
WORKDIR /app
COPY package.json ./
RUN npm install --omit=dev --ignore-scripts
COPY src ./src
ENV BIND_HOST=0.0.0.0
USER node
EXPOSE 8080
CMD ["npm","start"]

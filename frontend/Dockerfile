FROM node:20-slim
WORKDIR /app
COPY package*.json ./
RUN npm install --no-audit --no-fund --maxsockets 1
COPY . .
ENV NEXT_PUBLIC_API_URL=https://kestrion-backend-1063240526610.us-central1.run.app
ENV NODE_OPTIONS=--max-old-space-size=3072
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm run build
ENV PORT=8080
CMD npm start

# Runtime image only: .next is built beforehand in CI (it needs the prod env to prerender).
FROM node:24-slim
WORKDIR /app
ENV NODE_ENV=production HOSTNAME=0.0.0.0 PORT=8080
COPY .next/standalone ./
COPY .next/static ./.next/static
COPY public ./public
USER node
EXPOSE 8080
CMD ["node", "server.js"]

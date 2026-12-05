FROM node:24-bookworm-slim@sha256:f3690d9da7fcdea20facb2f14f08cbd0f6e442164d8b4bae44f11e850597b48f AS dependencies
WORKDIR /opt/liftie
RUN npm install --global --ignore-scripts pnpm@10.15.1
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --prod --frozen-lockfile --ignore-scripts

FROM node:24-bookworm-slim@sha256:f3690d9da7fcdea20facb2f14f08cbd0f6e442164d8b4bae44f11e850597b48f
WORKDIR /opt/liftie
ENV NODE_ENV=production PORT=3000
COPY --from=dependencies /opt/liftie/node_modules ./node_modules
COPY package.json License.md ./
COPY lib ./lib
COPY deploy/railway.js ./deploy/railway.js
USER node
EXPOSE 3000
CMD ["node", "deploy/railway.js"]

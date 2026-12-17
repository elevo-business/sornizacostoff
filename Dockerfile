# Container für Coolify (Build Pack „Dockerfile“, Port 80).
# LIVE=1 (Standard) baut für https://costoff.de: ohne noindex, mit canonical, robots.txt erlaubt.
# Für die Coolify-Testadresse Build-Argument LIVE=0 setzen.

FROM python:3.12-alpine AS build
ARG LIVE=1
WORKDIR /src
COPY . .
RUN LIVE="$LIVE" python3 scripts/build.py

FROM nginx:alpine
COPY deploy/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /src/_nginx/redirects.map /etc/nginx/redirects.map
COPY --from=build /src/_site /usr/share/nginx/html
EXPOSE 80

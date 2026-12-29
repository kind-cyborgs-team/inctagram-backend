FROM alpine:latest

ARG BIN=minio
ARG VERSION=RELEASE.2025-09-07T16-13-09Z

RUN apk add --no-cache ca-certificates curl

RUN if [ "$BIN" = "minio" ]; then \
      URL="https://github.com/minio/minio/releases/download/${VERSION}/minio.linux-amd64.${VERSION}"; \
    else \
      URL="https://dl.min.io/aistor/mc/release/linux-amd64/mc"; \
    fi && \
    curl -f -L "$URL" -o /usr/local/bin/${BIN} && \
    chmod +x /usr/local/bin/${BIN}

ENTRYPOINT ["/usr/local/bin/minio"]
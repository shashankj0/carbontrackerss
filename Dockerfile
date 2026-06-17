FROM nginx:alpine

# Copy local application source files into Nginx default public directory
COPY index.html /usr/share/nginx/html/index.html
COPY index.css /usr/share/nginx/html/index.css
COPY index.js /usr/share/nginx/html/index.js

# Custom lightweight configuration to handle custom ports matching GCP Cloud Run specifications
RUN echo 'server { \
    listen 8080; \
    server_name localhost; \
    location / { \
        root /usr/share/nginx/html; \
        index index.html; \
        try_files $uri $uri/ /index.html; \
    } \
}' > /etc/nginx/conf.d/default.conf

# Expose port 8080 as required by GCP Cloud Run environment contracts
EXPOSE 8080

CMD ["nginx", "-g", "daemon off;"]

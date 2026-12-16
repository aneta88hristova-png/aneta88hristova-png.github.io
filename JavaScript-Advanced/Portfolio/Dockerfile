FROM nginx:alpine

# Kopiera alla dina webbfiler till NGINX standardmapp
COPY . /usr/share/nginx/html

# Exponera port 80 (NGINX standardport)
EXPOSE 80

# NGINX startar automatiskt
CMD ["nginx", "-g", "daemon off;"]
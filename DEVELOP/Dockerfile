FROM php:8.4-apache

RUN docker-php-ext-install pdo_mysql \
    && php -r 'exit(extension_loaded("pdo_mysql") && extension_loaded("mbstring") ? 0 : 1);'

WORKDIR /var/www/html
COPY index.php .htaccess ./
COPY admin/ admin/
COPY akun/ akun/
COPY assets/ assets/
COPY config/ config/
COPY game/ game/
COPY kuis/ kuis/
COPY materi/ materi/
COPY skor/ skor/
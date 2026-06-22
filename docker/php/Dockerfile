FROM php:8.2-apache

# Install the MySQL PDO driver (the base image only ships pdo_sqlite)
RUN docker-php-ext-install pdo pdo_mysql

# Enable Apache mod_rewrite (needed if .htaccess is added later)
RUN a2enmod rewrite

# Confirm installation
RUN php -r "echo 'PDO drivers: ' . implode(',', PDO::getAvailableDrivers()) . PHP_EOL;"

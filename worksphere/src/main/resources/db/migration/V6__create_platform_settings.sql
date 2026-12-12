CREATE TABLE platform_settings (
                                   id BIGINT NOT NULL PRIMARY KEY,
                                   platform_name VARCHAR(255) NOT NULL DEFAULT 'WorkSphere',
                                   support_email VARCHAR(255) NOT NULL DEFAULT 'support@worksphere.com',
                                   maintenance_mode BOOLEAN NOT NULL DEFAULT FALSE,
                                   allow_registrations BOOLEAN NOT NULL DEFAULT TRUE
);

INSERT INTO platform_settings (
    id,
    platform_name,
    support_email,
    maintenance_mode,
    allow_registrations
)
VALUES (
           1,
           'WorkSphere',
           'support@worksphere.com',
           FALSE,
           TRUE
       );
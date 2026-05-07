CREATE DATABASE DOANCUOIKI
GO

USE DOANCUOIKI
GO

CREATE TABLE USERS (
id INT  PRIMARY KEY IDENTITY(1,1),
name NVARCHAR(100),
email NVARCHAR(100) UNIQUE,
password NVARCHAR(255),
role NVARCHAR(20) CHECK (role IN('user', 'admin')),
create_at DATETIME DEFAULT GETDATE()
);

CREATE TABLE FIELDS (
id INT PRIMARY KEY IDENTITY(1,1),
name NVARCHAR(100),
location NVARCHAR(255),
price_per_hour DECIMAL(10,2),
status NVARCHAR(20) CHECK (status IN('available', 'maintenance')),
created_at DATETIME DEFAULT GETDATE()
);

CREATE TABLE time_slots (
id INT PRIMARY KEY IDENTITY(1,1),
start_time TIME,
end_time TIME
);   

CREATE TABLE BOOKINGS (
id INT PRIMARY KEY IDENTITY(1,1),
user_id INT,
field_id INT,
booking_date DATE, 
time_slot_id INT,
status NVARCHAR(20) CHECK (status IN('pending', 'confirmed', 'cancelled')),
created_at DATETIME DEFAULT GETDATE(),

FOREIGN KEY (user_id) REFERENCES users(id),
FOREIGN KEY (field_id) REFERENCES fields(id),
FOREIGN KEY (time_slot_id) REFERENCES time_slots(id),
);

ALTER TABLE bookings
ADD CONTRAINT UQ_booking UNIQUE (field_id, booking_date, time_slot_id);

CREATE TABLE payments (
id INT PRIMARY KEY IDENTITY(1,1),
booking_id INT,
amount DECIMAL (10,2),
status NVARCHAR(20) CHECK (status IN('paid', 'unpaid')),
FOREIGN KEY (booking_id) REFERENCES bookings(id)
);





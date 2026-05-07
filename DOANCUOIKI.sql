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
image_url NVARCHAR(MAX),
description NVARCHAR(MAX),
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
FOREIGN KEY (time_slot_id) REFERENCES time_slots(id)
);

ALTER TABLE bookings
ADD CONSTRAINT UQ_booking UNIQUE (field_id, booking_date, time_slot_id);

CREATE TABLE payments (
id INT PRIMARY KEY IDENTITY(1,1),
booking_id INT,
amount DECIMAL (10,2),
status NVARCHAR(20) CHECK (status IN('paid', 'unpaid')),
FOREIGN KEY (booking_id) REFERENCES bookings(id)
);

-- THÊM DỮ LIỆU MẪU ĐỂ TEST
INSERT INTO users (name, email, password, role)
VALUES 
(N'Quản trị viên', 'admin@test.com', 'password', 'admin'),
(N'Người dùng test', 'user@test.com', 'password', 'user');

INSERT INTO fields (name, location, price_per_hour, status)
VALUES 
(N'Sân A', N'Quận 1', 200000, 'available'),
(N'Sân B', N'Quận 2', 250000, 'available'),
(N'Sân C', N'Quận 3', 200000, 'available'),
(N'Sân D', N'Quận 4', 250000, 'available'),
(N'Sân E', N'Quận 5', 200000, 'available'),
(N'Sân F', N'Quận 6', 250000, 'available'),
(N'Sân G', N'Quận 7', 200000, 'available'),
(N'Sân H', N'Quận 8', 250000, 'available'),
(N'Sân J', N'Quận 9', 200000, 'available'),
(N'Sân K', N'Quận 10', 250000, 'available'),
(N'Sân L', N'Quận 11', 200000, 'available'),
(N'Sân M', N'Quận 12', 250000, 'available'),
(N'Sân N', N'Quận Binh Tan', 200000, 'available'),
(N'Sân V', N'Quận Phu Nhuan', 250000, 'available'),
(N'Sân P', N'Quận Tan Phu', 200000, 'available'),
(N'Sân X', N'Quận Tan Binh', 250000, 'available');

INSERT INTO time_slots (start_time, end_time)
VALUES
('17:00:00', '18:00:00'),
('18:00:00', '19:00:00'),
('19:00:00', '20:00:00'),
('20:00:00', '21:00:00'),
('21:00:00', '22:00:00');

SELECT * FROM users;
SELECT * FROM fields;
SELECT * FROM time_slots;
SELECT * FROM BOOKINGS;

ALTER LOGIN sa WITH PASSWORD = '123456';
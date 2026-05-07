const express = require('express');
const cors = require('cors');
const crypto = require('crypto');
const { sql, poolPromise } = require('./db.cjs');

const app = express();
const PORT = process.env.PORT || 5000;
const sessions = new Map();

app.use(cors());
app.use(express.json());

const createToken = () => crypto.randomBytes(28).toString('hex');

const mapField = (row) => ({
  id: row.id.toString(),
  name: row.name,
  location: row.location,
  pricePerHour: Number(row.price_per_hour),
  description: row.description || '',
  imageUrl: row.image_url || '',
});

const mapBooking = (row) => ({
  id: row.id.toString(),
  userId: row.user_id.toString(),
  fieldId: row.field_id.toString(),
  date: row.booking_date ? row.booking_date.toISOString().slice(0, 10) : '',
  startTime: row.start_time ? row.start_time.substring(0, 5) : '',
  endTime: row.end_time ? row.end_time.substring(0, 5) : '',
  status: row.status,
  totalAmount: Number(row.total_amount || 0),
  field: row.field_id
    ? {
        id: row.field_id.toString(),
        name: row.field_name,
        location: row.field_location,
        pricePerHour: Number(row.field_price_per_hour),
        description: row.field_description || '',
        imageUrl: row.field_image_url || '',
      }
    : undefined,
});

const requireAuth = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Unauthorized' });
  }

  const token = authHeader.replace('Bearer ', '').trim();
  const user = sessions.get(token);
  if (!user) {
    return res.status(401).json({ message: 'Unauthorized' });
  }

  req.user = user;
  next();
};

const requireAdmin = (req, res, next) => {
  if (req.user?.role !== 'admin') {
    return res.status(403).json({ message: 'Admin access required' });
  }
  next();
};

const ensureSchema = async () => {
  const pool = await poolPromise;
  const request = pool.request();

  const tryAlter = async (sqlText) => {
    try {
      await request.query(sqlText);
    } catch (error) {
      const message = String(error.message || error);
      if (!message.includes('already exists') && !message.includes('Cannot add')) {
        console.warn('Schema update warning:', message);
      }
    }
  };

  await tryAlter("ALTER TABLE FIELDS ADD description NVARCHAR(1000) NULL");
  await tryAlter("ALTER TABLE FIELDS ADD image_url NVARCHAR(500) NULL");
  await tryAlter("ALTER TABLE BOOKINGS ADD start_time TIME NULL");
  await tryAlter("ALTER TABLE BOOKINGS ADD end_time TIME NULL");
  await tryAlter("ALTER TABLE BOOKINGS ADD total_amount DECIMAL(10,2) NULL");
};

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required.' });
  }

  const pool = await poolPromise;
  const result = await pool
    .request()
    .input('email', sql.NVarChar(100), email)
    .input('password', sql.NVarChar(255), password)
    .query('SELECT id, name, email, role FROM USERS WHERE email = @email AND password = @password');

  if (!result.recordset.length) {
    return res.status(401).json({ message: 'Email or password is incorrect.' });
  }

  const user = result.recordset[0];
  const token = createToken();
  sessions.set(token, {
    id: user.id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
  });

  res.json({ data: { user: { ...user, id: user.id.toString() }, token } });
});

app.post('/api/auth/register', async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ message: 'Name, email and password are required.' });
  }

  const pool = await poolPromise;
  const existing = await pool
    .request()
    .input('email', sql.NVarChar(100), email)
    .query('SELECT id FROM USERS WHERE email = @email');

  if (existing.recordset.length) {
    return res.status(400).json({ message: 'Email already exists.' });
  }

  const insert = await pool
    .request()
    .input('name', sql.NVarChar(100), name)
    .input('email', sql.NVarChar(100), email)
    .input('password', sql.NVarChar(255), password)
    .input('role', sql.NVarChar(20), 'user')
    .query(`INSERT INTO USERS (name, email, password, role) VALUES (@name, @email, @password, @role); SELECT SCOPE_IDENTITY() AS id;`);

  const row = insert.recordset[0];
  const token = createToken();
  const user = { id: row.id.toString(), name, email, role: 'user' };
  sessions.set(token, user);

  res.status(201).json({ data: { user, token } });
});

app.get('/api/fields', async (req, res) => {
  const pool = await poolPromise;
  const result = await pool.request().query('SELECT * FROM FIELDS');
  res.json({ data: result.recordset.map(mapField) });
});

app.get('/api/fields/:id', async (req, res) => {
  const pool = await poolPromise;
  const result = await pool
    .request()
    .input('id', sql.Int, parseInt(req.params.id, 10))
    .query('SELECT * FROM FIELDS WHERE id = @id');

  if (!result.recordset.length) {
    return res.status(404).json({ message: 'Field not found.' });
  }

  res.json({ data: mapField(result.recordset[0]) });
});

app.post('/api/fields', requireAuth, requireAdmin, async (req, res) => {
  const { name, location, pricePerHour, description = '', imageUrl = '' } = req.body;
  if (!name || !location || !pricePerHour) {
    return res.status(400).json({ message: 'Name, location and pricePerHour are required.' });
  }

  const pool = await poolPromise;
  const result = await pool
    .request()
    .input('name', sql.NVarChar(100), name)
    .input('location', sql.NVarChar(255), location)
    .input('pricePerHour', sql.Decimal(10, 2), pricePerHour)
    .input('description', sql.NVarChar(1000), description)
    .input('imageUrl', sql.NVarChar(500), imageUrl)
    .query(`INSERT INTO FIELDS (name, location, price_per_hour, description, image_url, status)
            VALUES (@name, @location, @pricePerHour, @description, @imageUrl, 'available');
            SELECT SCOPE_IDENTITY() AS id;`);

  const field = {
    id: result.recordset[0].id.toString(),
    name,
    location,
    pricePerHour: Number(pricePerHour),
    description,
    imageUrl,
  };
  res.status(201).json({ data: field });
});

app.put('/api/fields/:id', requireAuth, requireAdmin, async (req, res) => {
  const { name, location, pricePerHour, description = '', imageUrl = '' } = req.body;
  if (!name || !location || !pricePerHour) {
    return res.status(400).json({ message: 'Name, location and pricePerHour are required.' });
  }

  const pool = await poolPromise;
  await pool
    .request()
    .input('id', sql.Int, parseInt(req.params.id, 10))
    .input('name', sql.NVarChar(100), name)
    .input('location', sql.NVarChar(255), location)
    .input('pricePerHour', sql.Decimal(10, 2), pricePerHour)
    .input('description', sql.NVarChar(1000), description)
    .input('imageUrl', sql.NVarChar(500), imageUrl)
    .query(`UPDATE FIELDS SET
             name = @name,
             location = @location,
             price_per_hour = @pricePerHour,
             description = @description,
             image_url = @imageUrl
            WHERE id = @id`);

  const updated = await pool
    .request()
    .input('id', sql.Int, parseInt(req.params.id, 10))
    .query('SELECT * FROM FIELDS WHERE id = @id');

  if (!updated.recordset.length) {
    return res.status(404).json({ message: 'Field not found.' });
  }

  res.json({ data: mapField(updated.recordset[0]) });
});

app.delete('/api/fields/:id', requireAuth, requireAdmin, async (req, res) => {
  const pool = await poolPromise;
  await pool
    .request()
    .input('id', sql.Int, parseInt(req.params.id, 10))
    .query('DELETE FROM FIELDS WHERE id = @id');
  res.status(204).send();
});

app.get('/api/fields/time-slots', async (req, res) => {
  const pool = await poolPromise;
  const result = await pool.request().query('SELECT * FROM time_slots ORDER BY id');
  res.json({ data: result.recordset.map((row) => ({
    time_slot_id: row.id,
    start_time: row.start_time ? row.start_time.substring(0, 5) : '',
    end_time: row.end_time ? row.end_time.substring(0, 5) : '',
  })) });
});

app.get('/api/fields/available-slots', async (req, res) => {
  const date = req.query.date;
  if (!date) {
    return res.status(400).json({ message: 'Date is required.' });
  }

  const pool = await poolPromise;
  const result = await pool
    .request()
    .input('date', sql.Date, date)
    .query(`SELECT f.id AS field_id, ts.id AS time_slot_id, ts.start_time, ts.end_time
            FROM FIELDS f
            CROSS JOIN time_slots ts
            WHERE NOT EXISTS (
              SELECT 1 FROM BOOKINGS b
              WHERE b.field_id = f.id
                AND b.booking_date = @date
                AND (
                  b.time_slot_id = ts.id
                  OR (b.start_time IS NOT NULL AND b.end_time IS NOT NULL
                      AND NOT (b.end_time <= ts.start_time OR b.start_time >= ts.end_time))
                )
            )
            ORDER BY f.id, ts.id`);

  res.json({ data: result.recordset.map((row) => ({
    field_id: row.field_id,
    time_slot_id: row.time_slot_id,
    start_time: row.start_time ? row.start_time.substring(0, 5) : '',
    end_time: row.end_time ? row.end_time.substring(0, 5) : '',
  })) });
});

const parseTime = (value) => {
  if (!value) return null;
  return value.length <= 5 ? `${value}:00` : value;
};

const calculateTotal = (pricePerHour, startTime, endTime) => {
  const start = new Date(`1970-01-01T${parseTime(startTime)}`);
  const end = new Date(`1970-01-01T${parseTime(endTime)}`);
  const diff = (end.getTime() - start.getTime()) / (1000 * 60 * 60);
  return Math.max(0, diff) * Number(pricePerHour);
};

app.post('/api/bookings', requireAuth, async (req, res) => {
  const { user_id, field_id, booking_date, time_slot_id, start_time, end_time } = req.body;
  if (!user_id || !field_id || !booking_date) {
    return res.status(400).json({ message: 'user_id, field_id and booking_date are required.' });
  }

  if (req.user.role !== 'admin' && req.user.id !== user_id.toString()) {
    return res.status(403).json({ message: 'Cannot create booking for another user.' });
  }

  const pool = await poolPromise;
  const fieldResult = await pool
    .request()
    .input('fieldId', sql.Int, parseInt(field_id, 10))
    .query('SELECT price_per_hour FROM FIELDS WHERE id = @fieldId');

  if (!fieldResult.recordset.length) {
    return res.status(404).json({ message: 'Field not found.' });
  }

  const fieldPrice = fieldResult.recordset[0].price_per_hour;
  let bookingStart = null;
  let bookingEnd = null;

  if (time_slot_id) {
    const slotResult = await pool
      .request()
      .input('slotId', sql.Int, parseInt(time_slot_id, 10))
      .query('SELECT start_time, end_time FROM time_slots WHERE id = @slotId');

    if (!slotResult.recordset.length) {
      return res.status(404).json({ message: 'Time slot not found.' });
    }

    bookingStart = slotResult.recordset[0].start_time;
    bookingEnd = slotResult.recordset[0].end_time;
  } else {
    if (!start_time || !end_time) {
      return res.status(400).json({ message: 'Custom start_time and end_time are required when not choosing a slot.' });
    }
    bookingStart = parseTime(start_time);
    bookingEnd = parseTime(end_time);
    if (bookingStart >= bookingEnd) {
      return res.status(400).json({ message: 'end_time must be after start_time.' });
    }
  }

  const conflictResult = await pool
    .request()
    .input('fieldId', sql.Int, parseInt(field_id, 10))
    .input('date', sql.Date, booking_date)
    .input('slotId', sql.Int, time_slot_id ? parseInt(time_slot_id, 10) : 0)
    .input('startTime', sql.Time, bookingStart)
    .input('endTime', sql.Time, bookingEnd)
    .query(`SELECT TOP 1 1 FROM BOOKINGS b
            WHERE b.field_id = @fieldId
              AND b.booking_date = @date
              AND (
                (@slotId > 0 AND b.time_slot_id = @slotId)
                OR (b.start_time IS NOT NULL AND b.end_time IS NOT NULL
                    AND NOT (b.end_time <= @startTime OR b.start_time >= @endTime))
              )`);

  if (conflictResult.recordset.length) {
    return res.status(409).json({ message: 'Selected slot/time is already booked.' });
  }

  const totalAmount = calculateTotal(fieldPrice, bookingStart, bookingEnd);
  const insert = await pool
    .request()
    .input('userId', sql.Int, parseInt(user_id, 10))
    .input('fieldId', sql.Int, parseInt(field_id, 10))
    .input('date', sql.Date, booking_date)
    .input('slotId', sql.Int, time_slot_id ? parseInt(time_slot_id, 10) : null)
    .input('startTime', sql.Time, bookingStart)
    .input('endTime', sql.Time, bookingEnd)
    .input('status', sql.NVarChar(20), 'pending')
    .input('totalAmount', sql.Decimal(10, 2), totalAmount)
    .query(`INSERT INTO BOOKINGS (user_id, field_id, booking_date, time_slot_id, start_time, end_time, status, total_amount)
            VALUES (@userId, @fieldId, @date, @slotId, @startTime, @endTime, @status, @totalAmount);
            SELECT SCOPE_IDENTITY() AS id;`);

  const bookingId = insert.recordset[0].id;
  const bookingResult = await pool
    .request()
    .input('id', sql.Int, bookingId)
    .query(`SELECT b.*, f.name AS field_name, f.location AS field_location, f.price_per_hour AS field_price_per_hour, f.description AS field_description, f.image_url AS field_image_url
            FROM BOOKINGS b
            INNER JOIN FIELDS f ON b.field_id = f.id
            WHERE b.id = @id`);

  res.status(201).json({ data: mapBooking(bookingResult.recordset[0]) });
});

app.get('/api/bookings', requireAuth, async (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Admin access required' });
  }

  const pool = await poolPromise;
  const result = await pool
    .request()
    .query(`SELECT b.*, f.name AS field_name, f.location AS field_location, f.price_per_hour AS field_price_per_hour, f.description AS field_description, f.image_url AS field_image_url
            FROM BOOKINGS b
            LEFT JOIN FIELDS f ON b.field_id = f.id
            ORDER BY b.id DESC`);

  res.json({ data: result.recordset.map(mapBooking) });
});

app.get('/api/bookings/user/:userId', requireAuth, async (req, res) => {
  const requestedUserId = req.params.userId;
  if (req.user.role !== 'admin' && req.user.id !== requestedUserId) {
    return res.status(403).json({ message: 'Forbidden' });
  }

  const pool = await poolPromise;
  const result = await pool
    .request()
    .input('userId', sql.Int, parseInt(requestedUserId, 10))
    .query(`SELECT b.*, f.name AS field_name, f.location AS field_location, f.price_per_hour AS field_price_per_hour, f.description AS field_description, f.image_url AS field_image_url
            FROM BOOKINGS b
            LEFT JOIN FIELDS f ON b.field_id = f.id
            WHERE b.user_id = @userId
            ORDER BY b.id DESC`);

  res.json({ data: result.recordset.map(mapBooking) });
});

app.delete('/api/bookings/:bookingId', requireAuth, async (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Admin access required' });
  }

  const pool = await poolPromise;
  await pool
    .request()
    .input('id', sql.Int, parseInt(req.params.bookingId, 10))
    .query('DELETE FROM BOOKINGS WHERE id = @id');

  res.status(204).send();
});

app.patch('/api/bookings/:bookingId/status', requireAuth, async (req, res) => {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Admin access required' });
  }

  const { status } = req.body;
  if (!['confirmed', 'cancelled'].includes(status)) {
    return res.status(400).json({ message: 'Status must be confirmed or cancelled.' });
  }

  const bookingId = parseInt(req.params.bookingId, 10);
  const pool = await poolPromise;

  const bookingResult = await pool
    .request()
    .input('id', sql.Int, bookingId)
    .query('SELECT * FROM BOOKINGS WHERE id = @id');

  if (!bookingResult.recordset.length) {
    return res.status(404).json({ message: 'Booking not found.' });
  }

  await pool
    .request()
    .input('id', sql.Int, bookingId)
    .input('status', sql.NVarChar(20), status)
    .query('UPDATE BOOKINGS SET status = @status WHERE id = @id');

  const updatedResult = await pool
    .request()
    .input('id', sql.Int, bookingId)
    .query(`SELECT b.*, f.name AS field_name, f.location AS field_location, f.price_per_hour AS field_price_per_hour, f.description AS field_description, f.image_url AS field_image_url
            FROM BOOKINGS b
            LEFT JOIN FIELDS f ON b.field_id = f.id
            WHERE b.id = @id`);

  res.json({ data: mapBooking(updatedResult.recordset[0]) });
});

app.post('/api/bookings/:bookingId/pay', requireAuth, async (req, res) => {
  const bookingId = parseInt(req.params.bookingId, 10);
  const pool = await poolPromise;

  const bookingResult = await pool
    .request()
    .input('id', sql.Int, bookingId)
    .query('SELECT * FROM BOOKINGS WHERE id = @id');

  if (!bookingResult.recordset.length) {
    return res.status(404).json({ message: 'Booking not found.' });
  }

  const booking = bookingResult.recordset[0];
  if (req.user.role !== 'admin' && req.user.id !== booking.user_id.toString()) {
    return res.status(403).json({ message: 'Cannot pay for another user\'s booking.' });
  }

  await pool
    .request()
    .input('id', sql.Int, bookingId)
    .query("UPDATE BOOKINGS SET status = 'confirmed' WHERE id = @id");

  res.json({ data: { message: 'Payment confirmed.' } });
});

app.use((req, res) => {
  res.status(404).json({ message: 'Endpoint not found.' });
});

(async () => {
  await ensureSchema();
  app.listen(PORT, () => {
    console.log(`🚀 API server is running on http://localhost:${PORT}`);
  });
})();

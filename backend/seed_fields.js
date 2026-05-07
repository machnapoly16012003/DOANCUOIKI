const sql = require('mssql/msnodesqlv8');

const config = {
  server: "localhost",
  database: "DOANCUOIKI",
  driver: "ODBC Driver 17 for SQL Server",
  options: {
    instanceName: "SQLEXPRESS",
    trustedConnection: true,
    trustServerCertificate: true,
  },
};

const newFields = [
  { name: 'Sân C', location: 'Quận 3', price: 200000 },
  { name: 'Sân D', location: 'Quận 4', price: 250000 },
  { name: 'Sân E', location: 'Quận 5', price: 200000 },
  { name: 'Sân F', location: 'Quận 6', price: 250000 },
  { name: 'Sân G', location: 'Quận 7', price: 200000 },
  { name: 'Sân H', location: 'Quận 8', price: 250000 },
  { name: 'Sân J', location: 'Quận 9', price: 200000 },
  { name: 'Sân K', location: 'Quận 10', price: 250000 },
  { name: 'Sân L', location: 'Quận 11', price: 200000 },
  { name: 'Sân M', location: 'Quận 12', price: 250000 },
  { name: 'Sân N', location: 'Quận Binh Tan', price: 200000 },
  { name: 'Sân V', location: 'Quận Phu Nhuan', price: 250000 },
  { name: 'Sân P', location: 'Quận Tan Phu', price: 200000 },
  { name: 'Sân X', location: 'Quận Tan Binh', price: 250000 },
];

async function seed() {
  try {
    const pool = await sql.connect(config);
    for (const field of newFields) {
      // Check if exists
      const check = await pool.request()
        .input('name', sql.NVarChar, field.name)
        .query('SELECT * FROM fields WHERE name = @name');
      
      if (check.recordset.length === 0) {
        await pool.request()
          .input('name', sql.NVarChar, field.name)
          .input('loc', sql.NVarChar, field.location)
          .input('price', sql.Decimal, field.price)
          .query(`INSERT INTO fields (name, location, price_per_hour, status) VALUES (@name, @loc, @price, 'available')`);
        console.log(`Added ${field.name}`);
      } else {
        console.log(`${field.name} already exists`);
      }
    }
    console.log('Done!');
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

seed();

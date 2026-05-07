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

async function testConnections() {
    try {
      console.log(`Trying Windows Auth...`);
      await sql.connect(config);
      console.log(`✅ SUCCESS! Database DOANCUOIKI is here.`);
      process.exit(0);
    } catch (err) {
      console.log(`❌ Failed: ${err.message}`);
      process.exit(1);
    }
}

testConnections();

const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const path = require("path");
require("dotenv").config();
const { connectDB } = require("./config/mongoDB");
const userRoutes = require("./router/userRoutes");
const chatRoutes = require("./router/chatRoutes");
const imageRoutes = require("./router/imageRoutes");
const remixRoutes = require("./router/remixRoutes");
const communityRoutes = require("./router/communityRoutes");

const app = express();
const PORT = process.env.PORT || 5000;

const allowedOrigins = process.env.FRONTEND_URL 
  ? process.env.FRONTEND_URL.split(',').map(url => url.trim())
  : ['http://localhost:5173', 'http://localhost:4000', 'http://localhost:5174'];

app.use(cors({
  origin: (origin, callback) => {
    if (!origin) {
      return callback(null, true);
    }
    
    if (allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('CORS 정책에 의해 차단되었습니다.'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Visitor-Id', 'X-Requested-With', 'Bearer'],
}));
app.use(cookieParser());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

app.use('/api/images', (req, res, next) => {
  req.setTimeout(600000);
  res.setTimeout(600000);
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('Keep-Alive', 'timeout=600, max=1000');
  next();
});

app.use('/api/remix', (req, res, next) => {
  req.setTimeout(600000);
  res.setTimeout(600000);
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('Keep-Alive', 'timeout=600, max=1000');
  next();
});

app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

let db;
connectDB()
  .then(({ db: database }) => {
    db = database;
    console.log("Express 서버와 MongoDB 연결 완료");
  })
  .catch((error) => {
    console.error("MongoDB 연결 실패:", error);
    process.exit(1);
  });

app.use((req, res, next) => {
  if (!db) {
    return res.status(503).json({ error: "DB 연결 중입니다. 잠시 후 다시 시도해주세요." });
  }
  next();
});

app.get("/", (req, res) => {
  res.json({
    message: "Server is running!",
    db: db ? "connected" : "disconnected",
  });
});

app.use("/api/users", userRoutes);
app.use("/api/chats", chatRoutes);
app.use("/api/images", imageRoutes);
app.use("/api/remix", remixRoutes);
app.use("/api/community", communityRoutes);

process.on("SIGINT", async () => {
  console.log("\n서버 종료 중...");
  const { closeDB } = require("./config/mongoDB");
  await closeDB();
  process.exit(0);
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

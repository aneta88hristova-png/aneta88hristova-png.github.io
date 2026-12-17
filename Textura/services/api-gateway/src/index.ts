import "./config.js";
import express from "express";
import cors from "cors";
import { createProxyMiddleware } from "http-proxy-middleware";

const app = express();
const PORT = process.env.PORT || 3000;

const AUTH_SERVICE = process.env.AUTH_SERVICE || "http://localhost:3001";
const PAINTING_SERVICE =
  process.env.PAINTING_SERVICE || "http://localhost:3002";
const CONTACT_SERVICE = process.env.CONTACT_SERVICE || "http://localhost:3003";
const PAYMENT_SERVICE = process.env.PAYMENT_SERVICE || "http://localhost:3004";

app.use(cors());

app.get("/health", (_req, res) => {
  res.json({
    status: "ok",
    service: "api-gateway",
    routes: {
      auth: "/api/auth",
      paintings: "/api/paintings",
      contact: "/api/contact",
      subscribe: "/api/subscribe",
      orders: "/api/orders",
      uploads: "/uploads",
    },
  });
});

// Proxy-regler med pathRewrite så prefixet behålls
app.use(
  "/api/auth",
  createProxyMiddleware({
    target: AUTH_SERVICE,
    changeOrigin: true,
    pathRewrite: (path) => `/api/auth${path}`,
  }),
);

app.use(
  "/api/paintings",
  createProxyMiddleware({
    target: PAINTING_SERVICE,
    changeOrigin: true,
    pathRewrite: (path) => `/api/paintings${path}`,
  }),
);

app.use(
  "/uploads",
  createProxyMiddleware({
    target: PAINTING_SERVICE,
    changeOrigin: true,
    pathRewrite: (path) => `/uploads${path}`,
  }),
);

app.use(
  "/api/contact",
  createProxyMiddleware({
    target: CONTACT_SERVICE,
    changeOrigin: true,
    pathRewrite: (path) => `/api/contact${path}`,
  }),
);

app.use(
  "/api/subscribe",
  createProxyMiddleware({
    target: CONTACT_SERVICE,
    changeOrigin: true,
    pathRewrite: (path) => `/api/subscribe${path}`,
  }),
);

app.use(
  "/api/orders",
  createProxyMiddleware({
    target: PAYMENT_SERVICE,
    changeOrigin: true,
    pathRewrite: (path) => `/api/orders${path}`,
  }),
);

// /api/admin/auth → auth-service (users)
app.use(
  '/api/admin/users',
  createProxyMiddleware({
    target: AUTH_SERVICE,
    changeOrigin: true,
    pathRewrite: (path) => `/api/admin/users${path}`,
  })
);

// /api/admin/messages + /subscribers → contact-service
app.use(
  '/api/admin/messages',
  createProxyMiddleware({
    target: CONTACT_SERVICE,
    changeOrigin: true,
    pathRewrite: (path) => `/api/admin/messages${path}`,
  })
);

app.use(
  '/api/admin/subscribers',
  createProxyMiddleware({
    target: CONTACT_SERVICE,
    changeOrigin: true,
    pathRewrite: (path) => `/api/admin/subscribers${path}`,
  })
);

// /api/admin/orders → payment-service
app.use(
  '/api/admin/orders',
  createProxyMiddleware({
    target: PAYMENT_SERVICE,
    changeOrigin: true,
    pathRewrite: (path) => `/api/admin/orders${path}`,
  })
);

app.listen(PORT, () => {
  console.log(`✅ api-gateway listening on http://localhost:${PORT}`);
  console.log(`   /api/auth      → ${AUTH_SERVICE}`);
  console.log(`   /api/admin     → ${AUTH_SERVICE}`);
  console.log(`   /api/paintings → ${PAINTING_SERVICE}`);
  console.log(`   /uploads       → ${PAINTING_SERVICE}`);
  console.log(`   /api/contact   → ${CONTACT_SERVICE}`);
  console.log(`   /api/subscribe → ${CONTACT_SERVICE}`);
  console.log(`   /api/orders    → ${PAYMENT_SERVICE}`);
});

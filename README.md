# WEDPLAN PRO

**Smart Wedding Planning Platform for Professionals**

![WEDPLAN PRO](https://img.shields.io/badge/Version-1.0.0-gold)
![Next.js](https://img.shields.io/badge/Next.js-16-black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)
![Prisma](https://img.shields.io/badge/Prisma-SQLite-green)

## 🚀 Features

### Core Functionality
- **User Authentication** - JWT-based auth with password hashing
- **Dashboard** - Overview of weddings, clients, tasks
- **Wedding Management** - Create, edit, delete wedding events
- **Client Management** - Manage wedding clients and contacts
- **Vendor Management** - Track vendors by category with ratings
- **Task Management** - Timeline and task tracking with priorities
- **Calendar View** - Monthly calendar with events
- **Pricing Page** - SaaS subscription tiers
- **Admin Panel** - Platform statistics (admin only)

### Tech Stack
- **Frontend**: Next.js 16, React 19, TypeScript, Tailwind CSS, shadcn/ui
- **Backend**: Next.js API Routes
- **Database**: SQLite with Prisma ORM
- **Auth**: JWT with bcryptjs password hashing

## 📦 Installation

```bash
# Clone the repository
git clone https://github.com/FarhanAkhtar4/wedplan-pro.git
cd wedplan-pro

# Install dependencies
bun install

# Set up the database
bun run db:push

# Start development server
bun run dev
```

## 🔧 Environment Variables

Create a `.env` file in the root directory:

```env
DATABASE_URL="file:./db/custom.db"
JWT_SECRET="your-secret-key-change-in-production"
```

## 🚀 Deployment to Vercel

### Option 1: Deploy via Vercel Dashboard (Recommended)

1. Go to [vercel.com](https://vercel.com) and sign in
2. Click "Add New Project"
3. Import your GitHub repository: `FarhanAkhtar4/wedplan-pro`
4. Configure environment variables:
   - `DATABASE_URL` - SQLite connection string
   - `JWT_SECRET` - Secret key for JWT tokens
5. Click "Deploy"

### Option 2: Deploy via CLI

```bash
# Install Vercel CLI
npm i -g vercel

# Login to Vercel
vercel login

# Deploy
vercel --prod
```

### Important Notes for Vercel Deployment

⚠️ **SQLite Limitation**: Vercel is serverless and doesn't support persistent SQLite databases. For production, you should:

1. **Use a cloud database** like:
   - [PlanetScale](https://planetscale.com) (MySQL)
   - [Supabase](https://supabase.com) (PostgreSQL)
   - [Neon](https://neon.tech) (PostgreSQL)

2. **Update `prisma/schema.prisma`**:
```prisma
datasource db {
  provider = "postgresql" // or "mysql"
  url      = env("DATABASE_URL")
}
```

3. **Update environment variables** in Vercel dashboard

## 📱 Screenshots

### Login Page
![Login](./screenshots/login.png)

### Dashboard
![Dashboard](./screenshots/dashboard.png)

### Weddings
![Weddings](./screenshots/weddings.png)

## 🔐 Default Admin Access

For testing, you can create an account through the signup page. The first user will have "planner" role.

To create an admin user, manually update the user's role in the database:
```sql
UPDATE users SET role = 'admin' WHERE email = 'your-email@example.com';
```

## 📝 License

MIT License - feel free to use this project for your own purposes.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

---

Built with ❤️ for wedding professionals

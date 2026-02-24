-- ============================================================
-- AIPulse 数据库迁移 — 订阅分类偏好
-- 在 Supabase Dashboard > SQL Editor 中执行此脚本
-- ============================================================

-- 1. 若 email_subscriptions 表不存在，先创建它
CREATE TABLE IF NOT EXISTS email_subscriptions (
  id          uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id     uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  email       text NOT NULL,
  subscribed  boolean NOT NULL DEFAULT false,
  frequency   text NOT NULL DEFAULT 'daily' CHECK (frequency IN ('immediate', 'daily', 'weekly')),
  last_sent_at timestamptz,
  created_at  timestamptz DEFAULT now(),
  updated_at  timestamptz DEFAULT now(),
  UNIQUE(user_id)
);

-- 2. 添加 categories 列（文章类型偏好，null = 全部）
ALTER TABLE email_subscriptions
  ADD COLUMN IF NOT EXISTS categories text[] DEFAULT NULL;

-- 3. 添加 brands 列（关注公司偏好，null = 全部）
ALTER TABLE email_subscriptions
  ADD COLUMN IF NOT EXISTS brands text[] DEFAULT NULL;

-- 4. 启用 Row Level Security（若未启用）
ALTER TABLE email_subscriptions ENABLE ROW LEVEL SECURITY;

-- 5. RLS 策略：用户只能读写自己的订阅记录
DO $$
BEGIN
  -- 读取
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE tablename = 'email_subscriptions' AND policyname = 'Users can view own subscription'
  ) THEN
    CREATE POLICY "Users can view own subscription"
      ON email_subscriptions FOR SELECT
      USING (auth.uid() = user_id);
  END IF;

  -- 插入
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE tablename = 'email_subscriptions' AND policyname = 'Users can insert own subscription'
  ) THEN
    CREATE POLICY "Users can insert own subscription"
      ON email_subscriptions FOR INSERT
      WITH CHECK (auth.uid() = user_id);
  END IF;

  -- 更新
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE tablename = 'email_subscriptions' AND policyname = 'Users can update own subscription'
  ) THEN
    CREATE POLICY "Users can update own subscription"
      ON email_subscriptions FOR UPDATE
      USING (auth.uid() = user_id);
  END IF;
END $$;

-- 6. Service role 可读取所有记录（cron job 使用 admin 客户端）
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE tablename = 'email_subscriptions' AND policyname = 'Service role can read all subscriptions'
  ) THEN
    CREATE POLICY "Service role can read all subscriptions"
      ON email_subscriptions FOR SELECT
      TO service_role
      USING (true);
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE tablename = 'email_subscriptions' AND policyname = 'Service role can update all subscriptions'
  ) THEN
    CREATE POLICY "Service role can update all subscriptions"
      ON email_subscriptions FOR UPDATE
      TO service_role
      USING (true);
  END IF;
END $$;

-- 完成
SELECT 'Migration completed successfully.' AS status;

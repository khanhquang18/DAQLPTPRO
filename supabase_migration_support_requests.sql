-- Migration cho tính năng Yêu Cầu Hỗ Trợ (Support Requests)
-- Chạy đoạn mã này trong Supabase SQL Editor

CREATE TABLE public.support_requests (
  id uuid NOT NULL DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  room_id uuid NOT NULL,
  landlord_id uuid NOT NULL,
  title text NOT NULL,
  description text NOT NULL,
  status text DEFAULT 'pending'::text CHECK (status = ANY (ARRAY['pending'::text, 'processing'::text, 'resolved'::text])),
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now(),
  CONSTRAINT support_requests_pkey PRIMARY KEY (id),
  CONSTRAINT support_requests_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES auth.users(id),
  CONSTRAINT support_requests_room_id_fkey FOREIGN KEY (room_id) REFERENCES public.rooms(id) ON DELETE CASCADE,
  CONSTRAINT support_requests_landlord_id_fkey FOREIGN KEY (landlord_id) REFERENCES auth.users(id)
);

-- RLS Policies
ALTER TABLE public.support_requests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Tenants can view their own requests"
  ON public.support_requests FOR SELECT
  USING (auth.uid() = tenant_id);

CREATE POLICY "Tenants can insert their own requests"
  ON public.support_requests FOR INSERT
  WITH CHECK (auth.uid() = tenant_id);

CREATE POLICY "Landlords can view requests for their rooms"
  ON public.support_requests FOR SELECT
  USING (auth.uid() = landlord_id);

CREATE POLICY "Landlords can update requests for their rooms"
  ON public.support_requests FOR UPDATE
  USING (auth.uid() = landlord_id);

-- Gửi thông báo realtime (nếu sau này cần thiết)
alter publication supabase_realtime add table support_requests;

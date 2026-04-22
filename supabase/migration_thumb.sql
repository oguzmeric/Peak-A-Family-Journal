-- Peak: thumbnail path eklendi
alter table public.memory_photos add column if not exists thumb_path text;

begin;

alter table public.dreams
  add column if not exists input_type text not null default 'text',
  add column if not exists input_json jsonb not null default '{}'::jsonb,
  add column if not exists brief_json jsonb not null default '{}'::jsonb;

alter table public.dreams
  drop constraint if exists dreams_input_type_check;

alter table public.dreams
  add constraint dreams_input_type_check
  check (input_type in ('text', 'drawing', 'mixed'));

comment on column public.dreams.input_type is 'Original input family for DreamBrief: text, drawing, or mixed.';
comment on column public.dreams.input_json is 'Raw user input metadata for the DreamBrief input layer. Do not store original drawing base64 here.';
comment on column public.dreams.brief_json is 'DreamBrief v2 output used between user input and later R4 game generation.';

commit;

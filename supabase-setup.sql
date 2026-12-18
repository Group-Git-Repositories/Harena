-- Harena Coffee schema setup for project wcntihbrtnnudaqkjfmq
-- Run once in Supabase Dashboard -> SQL Editor.
-- Drops the old public schema (removes conflicting coffee-bet tables) and recreates it.

begin;

drop schema public cascade;
create schema public;

grant usage on schema public to anon, authenticated, service_role;
grant all on schema public to postgres, service_role;

create type public.app_role as enum ('admin');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select, update on public.profiles to authenticated;
grant all on public.profiles to service_role;
alter table public.profiles enable row level security;
create policy "Users can read own profile" on public.profiles for select to authenticated using ((select auth.uid()) = id);
create policy "Users can update own profile" on public.profiles for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.app_role not null,
  unique(user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;
create index user_roles_user_id_idx on public.user_roles(user_id);
create policy "Users can read own roles" on public.user_roles for select to authenticated using ((select auth.uid()) = user_id);

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;
revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, service_role;

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, nullif(new.raw_user_meta_data ->> 'display_name', ''));
  if lower(new.email) = 'rohadev1@gmail.com' then
    insert into public.user_roles (user_id, role) values (new.id, 'admin') on conflict do nothing;
  end if;
  return new;
end;
$$;
revoke all on function public.handle_new_user() from public, anon, authenticated;
create trigger on_auth_user_created after insert on auth.users for each row execute procedure public.handle_new_user();

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name_en text not null,
  name_am text not null,
  description_en text not null default '',
  description_am text not null default '',
  image_url text,
  display_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select on public.categories to anon;
grant select, insert, update, delete on public.categories to authenticated;
grant all on public.categories to service_role;
alter table public.categories enable row level security;
create policy "Public can read active categories" on public.categories for select to anon using (is_active);
create policy "Admins can read categories" on public.categories for select to authenticated using (is_active or (select public.has_role((select auth.uid()), 'admin')));
create policy "Admins can insert categories" on public.categories for insert to authenticated with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins can update categories" on public.categories for update to authenticated using ((select public.has_role((select auth.uid()), 'admin'))) with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins can delete categories" on public.categories for delete to authenticated using ((select public.has_role((select auth.uid()), 'admin')));

create table public.products (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.categories(id) on delete restrict,
  name_en text not null,
  name_am text not null,
  description_en text not null default '',
  description_am text not null default '',
  price numeric(10,2) not null check (price >= 0),
  image_url text,
  is_featured boolean not null default false,
  is_available boolean not null default true,
  is_published boolean not null default true,
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select on public.products to anon;
grant select, insert, update, delete on public.products to authenticated;
grant all on public.products to service_role;
alter table public.products enable row level security;
create index products_category_id_idx on public.products(category_id, display_order);
create policy "Public can read published products" on public.products for select to anon using (is_published);
create policy "Admins can read products" on public.products for select to authenticated using (is_published or (select public.has_role((select auth.uid()), 'admin')));
create policy "Admins can insert products" on public.products for insert to authenticated with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins can update products" on public.products for update to authenticated using ((select public.has_role((select auth.uid()), 'admin'))) with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins can delete products" on public.products for delete to authenticated using ((select public.has_role((select auth.uid()), 'admin')));

create table public.homepage_contents (
  id boolean primary key default true check (id),
  hero_headline_en text not null,
  hero_headline_am text not null,
  hero_description_en text not null,
  hero_description_am text not null,
  welcome_en text not null default '',
  welcome_am text not null default '',
  cta_en text not null,
  cta_am text not null,
  hero_image_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select on public.homepage_contents to anon;
grant select, update on public.homepage_contents to authenticated;
grant all on public.homepage_contents to service_role;
alter table public.homepage_contents enable row level security;
create policy "Public can read homepage" on public.homepage_contents for select to anon using (true);
create policy "Admins can read homepage" on public.homepage_contents for select to authenticated using (true);
create policy "Admins can update homepage" on public.homepage_contents for update to authenticated using ((select public.has_role((select auth.uid()), 'admin'))) with check ((select public.has_role((select auth.uid()), 'admin')));

create table public.about_contents (
  id boolean primary key default true check (id),
  title_en text not null,
  title_am text not null,
  story_en text not null,
  story_am text not null,
  atmosphere_en text not null default '',
  atmosphere_am text not null default '',
  image_url text,
  secondary_image_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select on public.about_contents to anon;
grant select, update on public.about_contents to authenticated;
grant all on public.about_contents to service_role;
alter table public.about_contents enable row level security;
create policy "Public can read about" on public.about_contents for select to anon using (true);
create policy "Admins can read about" on public.about_contents for select to authenticated using (true);
create policy "Admins can update about" on public.about_contents for update to authenticated using ((select public.has_role((select auth.uid()), 'admin'))) with check ((select public.has_role((select auth.uid()), 'admin')));

create table public.gallery_images (
  id uuid primary key default gen_random_uuid(),
  image_url text not null,
  caption_en text not null default '',
  caption_am text not null default '',
  alt_en text not null default '',
  alt_am text not null default '',
  display_order integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select on public.gallery_images to anon;
grant select, insert, update, delete on public.gallery_images to authenticated;
grant all on public.gallery_images to service_role;
alter table public.gallery_images enable row level security;
create policy "Public can read published gallery" on public.gallery_images for select to anon using (is_published);
create policy "Admins can read gallery" on public.gallery_images for select to authenticated using (is_published or (select public.has_role((select auth.uid()), 'admin')));
create policy "Admins can insert gallery" on public.gallery_images for insert to authenticated with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins can update gallery" on public.gallery_images for update to authenticated using ((select public.has_role((select auth.uid()), 'admin'))) with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins can delete gallery" on public.gallery_images for delete to authenticated using ((select public.has_role((select auth.uid()), 'admin')));

create table public.site_settings (
  id boolean primary key default true check (id),
  phone text not null default 'Phone number to be confirmed',
  opening_hours_en text not null default 'Opening hours to be confirmed',
  opening_hours_am text not null default 'የስራ ሰዓቶች ይጠበቃሉ',
  footer_description_en text not null,
  footer_description_am text not null,
  location_en text not null default 'Location to be confirmed',
  location_am text not null default 'አድራሻ ይጠበቃል',
  menu_notice_en text not null default 'Sample menu and prices for review — please confirm with our team.',
  menu_notice_am text not null default 'ዓይነተ ምናሌ እና ዋጋዎች ለግምገማ — እባክዎ ከቡድናችን ጋር ያረጋግጡ።',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select on public.site_settings to anon;
grant select, update on public.site_settings to authenticated;
grant all on public.site_settings to service_role;
alter table public.site_settings enable row level security;
create policy "Public can read settings" on public.site_settings for select to anon using (true);
create policy "Admins can read settings" on public.site_settings for select to authenticated using (true);
create policy "Admins can update settings" on public.site_settings for update to authenticated using ((select public.has_role((select auth.uid()), 'admin'))) with check ((select public.has_role((select auth.uid()), 'admin')));

create or replace function public.set_updated_at()
returns trigger language plpgsql as $$ begin new.updated_at = now(); return new; end; $$;
create trigger profiles_updated_at before update on public.profiles for each row execute function public.set_updated_at();
create trigger categories_updated_at before update on public.categories for each row execute function public.set_updated_at();
create trigger products_updated_at before update on public.products for each row execute function public.set_updated_at();
create trigger homepage_updated_at before update on public.homepage_contents for each row execute function public.set_updated_at();
create trigger about_updated_at before update on public.about_contents for each row execute function public.set_updated_at();
create trigger gallery_updated_at before update on public.gallery_images for each row execute function public.set_updated_at();
create trigger settings_updated_at before update on public.site_settings for each row execute function public.set_updated_at();

create policy "Public can read uploaded media" on storage.objects for select to anon using (bucket_id = 'coffee-bet-media');
create policy "Administrators can read uploaded media" on storage.objects for select to authenticated using (bucket_id = 'coffee-bet-media' or (select public.has_role((select auth.uid()), 'admin')));
create policy "Administrators can upload media" on storage.objects for insert to authenticated with check (bucket_id = 'coffee-bet-media' and (select public.has_role((select auth.uid()), 'admin')));
create policy "Administrators can replace media" on storage.objects for update to authenticated using (bucket_id = 'coffee-bet-media' and (select public.has_role((select auth.uid()), 'admin'))) with check (bucket_id = 'coffee-bet-media' and (select public.has_role((select auth.uid()), 'admin')));
create policy "Administrators can delete media" on storage.objects for delete to authenticated using (bucket_id = 'coffee-bet-media' and (select public.has_role((select auth.uid()), 'admin')));

insert into public.categories (slug, name_en, name_am, description_en, description_am, image_url, display_order) values
('hot-coffee','Hot Coffee','ትኩስ ቡና','Ethiopian coffee, carefully brewed.','በጥንቃቄ የተዘጋጀ የኢትዮጵያ ቡና።','https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=900&q=85',1),
('cold-coffee','Cold Coffee','ቀዝቃዛ ቡና','Slow-steeped and served over ice.','በቀዝቃዛ ውሃ የተዘጋጀ ቡና።','https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?auto=format&fit=crop&w=900&q=85',2),
('tea','Tea','ሻይ','Fragrant leaves and gentle spices.','ሽታ ያላቸው ቅመማ ቅመሞች።','https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=900&q=85',3),
('fresh-juice','Fresh Juice','ትኩስ ጭማቂ','Bright, fresh fruit, pressed to order.','ትኩስ ፍሬዎች በትኩስ ሁኔታ።','https://images.unsplash.com/photo-1600271886742-f049cd451bba?auto=format&fit=crop&w=900&q=85',4),
('smoothies','Smoothies','ስሙዚ','Creamy fruit blends, naturally refreshing.','ከፍሬዎች የተዘጋጀ ለስላሳ መጠጥ።','https://images.unsplash.com/photo-1553530666-ba11a7da3888?auto=format&fit=crop&w=900&q=85',5),
('breakfast','Breakfast','ቁርስ','A generous start to your morning.','ለጠዋትዎ ጣዕም ያለው ጅማሮ።','https://images.unsplash.com/photo-1533089860892-a7c6f0a88666?auto=format&fit=crop&w=900&q=85',6),
('desserts','Desserts','ጣፋጮች','A little sweetness for your coffee.','ለቡናዎ ጣፋጭ አ accompany።','https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=900&q=85',7),
('snacks','Snacks','መክሰስ','Small plates made for sharing.','ለመካፈል የሚሆኑ ቀላል ምግቦች።','https://images.unsplash.com/photo-1541592106381-b31e9677c0e5?auto=format&fit=crop&w=900&q=85',8),
('special-drinks','Special Drinks','ልዩ መጠጦች','Our own house creations.','የቤታችን ልዩ ፈጠራዎች።','https://images.unsplash.com/photo-1511920170033-f8396924c348?auto=format&fit=crop&w=900&q=85',9);

insert into public.products (category_id,name_en,name_am,description_en,description_am,price,image_url,is_featured,display_order)
select c.id, v.name_en, v.name_am, v.description_en, v.description_am, v.price, v.image_url, v.featured, v.ord from (values
('hot-coffee','Espresso','ኤስፕሬሶ','A concentrated shot with a rich crema and a clean, lasting finish.','በቂ ርዝመት ያለው ጠንካራ እና ንጹህ የቡና ጣዕም።',90,'https://images.unsplash.com/photo-1510707577719-ae7c14805e3a?auto=format&fit=crop&w=900&q=85',false,1),
('hot-coffee','Macchiato','ማኪያቶ','Espresso softened with a delicate layer of steamed milk foam.','ኤስፕሬሶ በለስላሳ የወተት አረፋ።',110,'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=900&q=85',true,2),
('hot-coffee','Cappuccino','ካፑቺኖ','Balanced espresso, steamed milk and a cloud of velvety foam.','ኤስፕሬሶ፣ የተሞቀ ወተት እና ለስላሳ አረፋ።',140,'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=900&q=85',true,3),
('cold-coffee','Iced Latte','ቀዝቃዛ ላቴ','Espresso and cold milk poured over ice for a smooth refreshment.','ኤስፕሬሶ እና ቀዝቃዛ ወተት በበረዶ ላይ።',160,'https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?auto=format&fit=crop&w=900&q=85',true,1),
('cold-coffee','Cold Brew','ኮልድ ብሪው','Slow-steeped coffee with a naturally sweet, rounded character.','በቀዝቃዛ ውሃ ለረጅም ጊዜ የተዘጋጀ ጣዕም ያለው ቡና።',170,'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=900&q=85',false,2),
('cold-coffee','Iced Mocha','ቀዝቃዛ ሞካ','Coffee, cocoa and milk over ice, finished with soft cream.','ቡና፣ ቮኮላ እና ወተት በበረዶ ላይ።',185,'https://images.unsplash.com/photo-1517959105821-eaf2591984ca?auto=format&fit=crop&w=900&q=85',false,3),
('tea','Ethiopian Spiced Tea','የኢትዮጵያ ቅመም ሻይ','Black tea infused with warming Ethiopian spices.','በኢትዮጵያ ቅመማ ቅመሞች የተሞላ ጥቁር ሻይ።',80,'https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=900&q=85',true,1),
('tea','Green Tea','አረንጓዴ ሻይ','A clean and delicate infusion with gentle grassy notes.','ንጹህ እና ለስላሳ የአረንጓዴ ሻይ።',75,'https://images.unsplash.com/photo-1597318181409-cf64d0b5d8a2?auto=format&fit=crop&w=900&q=85',false,2),
('tea','Lemon Ginger Tea','ሎሚ እና ዝንጅብል ሻይ','Fresh ginger and lemon for a bright, comforting cup.','ትኩስ ዝንጅብል እና ሎሚ ለማጽናኛ ሻይ።',95,'https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=900&q=85',false,3),
('fresh-juice','Orange Juice','የብርቱካን ጭማቂ','Freshly squeezed orange, served chilled and naturally sweet.','ትኩስ የተዘጋጀ የብርቱካን ጭማቂ።',130,'https://images.unsplash.com/photo-1600271886742-f049cd451bba?auto=format&fit=crop&w=900&q=85',false,1),
('fresh-juice','Mango Juice','የማንጎ ጭማቂ','Ripe mango blended to a smooth, sunny glass.','የበሰለ ማንጎ ለስላሳ ጭማቂ።',145,'https://images.unsplash.com/photo-1623065422902-30a2d299bbe4?auto=format&fit=crop&w=900&q=85',true,2),
('fresh-juice','Avocado Juice','የአቮካዶ ጭማቂ','Creamy avocado blended with a touch of citrus.','አቮካዶ ከሎሚ ጋር የተዘጋጀ ለስላሳ ጭማቂ።',150,'https://images.unsplash.com/photo-1622597467836-f3285f2131b8?auto=format&fit=crop&w=900&q=85',false,3),
('smoothies','Berry Smoothie','የቤሪ ስሙዚ','Mixed berries and yogurt blended until silky.','የተለያዩ ቤሪዎች እና ዮጉርት ለስላሳ ስሙዚ።',180,'https://images.unsplash.com/photo-1553530666-ba11a7da3888?auto=format&fit=crop&w=900&q=85',true,1),
('smoothies','Tropical Smoothie','ትሮፒካል ስሙዚ','Mango, pineapple and banana with a bright tropical finish.','ማንጎ፣ አናናስ እና ሙዝ የተቀላቀለ ስሙዚ።',180,'https://images.unsplash.com/photo-1505252585461-04db1eb84625?auto=format&fit=crop&w=900&q=85',false,2),
('smoothies','Banana Oat Smoothie','የሙዝ እና ኦትስ ስሙዚ','Banana, oats and milk for a satisfyingly creamy blend.','ሙዝ፣ ኦትስ እና ወተት የተቀላቀለ ስሙዚ።',175,'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?auto=format&fit=crop&w=900&q=85',false,3),
('breakfast','Eggs on Toast','እንቁላል በታች','Eggs prepared your way with toasted bread and fresh tomato.','እንቁላል ከጠብሳ ዳቦ እና ቲማቲም ጋር።',165,'https://images.unsplash.com/photo-1525351484163-7529414344d8?auto=format&fit=crop&w=900&q=85',false,1),
('breakfast','Pancakes & Honey','ፓንኬክ እና ማር','Fluffy pancakes served with honey and seasonal fruit.','ለስላሳ ፓንኬክ ከማር እና ፍሬ ጋር።',190,'https://images.unsplash.com/photo-1528207776546-365bb710ee93?auto=format&fit=crop&w=900&q=85',true,2),
('breakfast','Breakfast Combo','የቁርስ ስብስብ','Eggs, toast, fresh fruit and your choice of hot coffee or tea.','እንቁላል፣ ዳቦ፣ ፍሬ እና ቡና ወይም ሻይ።',240,'https://images.unsplash.com/photo-1533089860892-a7c6f0a88666?auto=format&fit=crop&w=900&q=85',false,3),
('desserts','Chocolate Cake','የቮኮሌት ኬክ','Rich chocolate layers with a smooth cocoa frosting.','ጥልቅ የቮኮሌት ንቅነቃ እና ለስላሳ ክሬም።',160,'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=900&q=85',true,1),
('desserts','Tiramisu','ቲራሚሱ','Coffee-soaked layers with mascarpone and a dusting of cocoa.','በቡና የተዘጋጀ ከማስካርፖኔ እና ኮኮዎ ጋር።',195,'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&w=900&q=85',false,2),
('desserts','Cheesecake','ቺዝኬክ','Creamy baked cheesecake with a delicate crumb base.','ለስላሳ የተጋገረ ቺዝኬክ።',185,'https://images.unsplash.com/photo-1533134242443-d4fd215305ad?auto=format&fit=crop&w=900&q=85',false,3),
('snacks','French Fries','ፍሬንች ፍራይስ','Golden crisp fries with our house dipping sauce.','ወርቃማ ፍሬንች ፍራይስ ከልዩ ሾርባ ጋር።',120,'https://images.unsplash.com/photo-1541592106381-b31e9677c0e5?auto=format&fit=crop&w=900&q=85',false,1),
('snacks','Club Sandwich','ክለብ ሳንድዊች','Layered chicken, egg and vegetables with toasted bread.','ዶሮ፣ እንቁላል እና አትክልት በጠብሳ ዳቦ።',210,'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=900&q=85',true,2),
('snacks','Crispy Spring Rolls','ስፕሪንግ ሮል','Crisp vegetable rolls with a sweet and savoury dip.','የአትክልት ስፕሪንግ ሮል ከሾርባ ጋር።',150,'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=900&q=85',false,3),
('special-drinks','Harena Coffee Signature','የሀረና ቡና ልዩ','Our house coffee with warm spice and a silky milk finish.','የቤታችን ቡና ከቅመም እና ለስላሳ ወተት ጋር።',195,'https://images.unsplash.com/photo-1511920170033-f8396924c348?auto=format&fit=crop&w=900&q=85',true,1),
('special-drinks','Honey Cinnamon Latte','የማር እና ቀረፋ ላቴ','Espresso, steamed milk, honey and a whisper of cinnamon.','ኤስፕሬሶ፣ ወተት፣ ማር እና ቀረፋ።',185,'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=900&q=85',true,2),
('special-drinks','Affogato','አፎጋቶ','Cold vanilla ice cream drowned in a fresh shot of espresso.','ቀዝቃዛ ቫኒላ አይስክሬም ከትኩስ ኤስፕሬሶ ጋር።',190,'https://images.unsplash.com/photo-1594631252845-29fc4cc8cde9?auto=format&fit=crop&w=900&q=85',false,3)
) as v(slug,name_en,name_am,description_en,description_am,price,image_url,featured,ord)
join public.categories c on c.slug = v.slug;

insert into public.homepage_contents (hero_headline_en,hero_headline_am,hero_description_en,hero_description_am,welcome_en,welcome_am,cta_en,cta_am,hero_image_url) values
('Where coffee feels like home.','ቡና የቤት ስሜት የሚሰጥበት።','A warm corner for thoughtful coffee, good company and slow moments.','ለጣዕም ያለው ቡና፣ ለጥሩ ወዳጅነት እና ለመረጋጋት ሞቅ ያለ ስፍራ።','Your everyday coffee ritual, made warmer.','የእለት ተእለት የቡና ልምድዎ በይበልጥ ሞቅ ያለ።','Explore our menu','ምናሌያችንን ይመልከቱ','/assets/coffee-bet-mural.jpg');
insert into public.about_contents (title_en,title_am,story_en,story_am,atmosphere_en,atmosphere_am,image_url,secondary_image_url) values
('Rooted in coffee. Made for connection.','በቡና ስር የሰደደ። ለግንኙነት የተሰራ።','Harena Coffee is an Ethiopian coffee house built around a simple idea: a good cup can make room for a better moment. We welcome you into a warm, green-filled space where every visit feels personal.','ሀረና ቡና በቀላል ሀሳብ ላይ የተመሰረተ የኢትዮጵያ ቡና ቤት ነው፦ ጥሩ ቡና የተሻለ ጊዜ ሊፈጥር ይችላል። እያንዳንዱ ጉብኝት ግላዊ እንዲሆን በሞቅ ያለ እና አረንጓዴ ስፍራ እንቀበልዎታለን።','Warm wood, deep greens and the gentle glow of café lights set the scene for conversation, quiet work and unhurried coffee.','ሞቅ ያለ እንጨት፣ ጥልቅ አረንጓዴ እና የምትሆን ብርሃን ለውይይት፣ ለሥራ እና ለቡና ደስታ ይሠራል።','/assets/coffee-bet-reading-corner.jpg','/assets/coffee-bet-green-wall.jpg');
insert into public.gallery_images (image_url,caption_en,caption_am,alt_en,alt_am,display_order) values
('/assets/coffee-bet-counter.jpg','The heart of our coffee house','የቡና ቤታችን ማዕከል','Harena Coffee wooden counter and warm pendant lights','የሀረና ቡና የእንጨት ካውንተር እና ሞቅ ያለ ብርሃን',1),
('/assets/coffee-bet-green-wall.jpg','A little green, a little calm','ትንሽ አረንጓዴ፣ ትንሽ ሰላም','Green wall with sculptural planters','አረንጓዴ ግድግዳ እና የአበቃ ማስቀመጫዎች',2),
('/assets/coffee-bet-reading-corner.jpg','Your quiet corner','የእርስዎ ጸጥ ያለ ስፍራ','Reading corner with books and warm lighting','የንባብ ስፍራ ከመጻሕፍት እና ብርሃን ጋር',3),
('/assets/coffee-bet-mural.jpg','Art, warmth and character','ጥበብ፣ ሙቀት እና ባሕርይ','Harena Coffee mural and seating area','የሀረና ቡና ሥዕል እና መቀመጫ',4);
insert into public.site_settings (footer_description_en,footer_description_am) values
('Ethiopian coffee, warm company and a space to feel at home.','የኢትዮጵያ ቡና፣ ሞቅ ያለ ወዳጅነት እና እንደ ቤት የሚያስሰማ ስፍራ።');

commit;

-- Profils utilisateurs, avec le drapeau admin
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  is_admin boolean not null default false,
  created_at timestamptz default now()
);

alter table public.profiles enable row level security;

create policy "Voir son propre profil"
  on public.profiles for select
  using (auth.uid() = id);

-- Commandes / tickets : une ligne par paiement, à traiter manuellement par l'admin
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  email text not null,
  plan text not null,
  amount text not null,
  status text not null default 'en_attente', -- en_attente | traitee
  stripe_session_id text,
  xtream_username text,
  xtream_password text,
  admin_note text,
  created_at timestamptz default now(),
  processed_at timestamptz,
  processed_by uuid references auth.users(id)
);

alter table public.orders enable row level security;

-- Le client voit uniquement ses propres commandes
create policy "Voir ses propres commandes"
  on public.orders for select
  using (auth.uid() = user_id);

-- Les admins voient et modifient toutes les commandes
create policy "Admin voit toutes les commandes"
  on public.orders for select
  using (exists (
    select 1 from public.profiles
    where profiles.id = auth.uid() and profiles.is_admin = true
  ));

create policy "Admin modifie les commandes"
  on public.orders for update
  using (exists (
    select 1 from public.profiles
    where profiles.id = auth.uid() and profiles.is_admin = true
  ));

-- Ecriture (insertion) reservee au service role (webhook Stripe)
create policy "Insertion reservee au service role"
  on public.orders for insert
  with check (auth.role() = 'service_role');

-- Abonnements actifs : mis à jour par l'admin au moment du traitement du ticket
create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  plan text not null,
  status text not null default 'inactive',
  expires_at timestamptz,
  xtream_username text,
  xtream_password text,
  order_id uuid references public.orders(id),
  updated_at timestamptz default now(),
  unique (user_id)
);

alter table public.subscriptions enable row level security;

create policy "Voir son propre abonnement"
  on public.subscriptions for select
  using (auth.uid() = user_id);

create policy "Admin gere les abonnements"
  on public.subscriptions for all
  using (exists (
    select 1 from public.profiles
    where profiles.id = auth.uid() and profiles.is_admin = true
  ));

-- Active le temps réel sur la table orders pour les notifications admin
alter publication supabase_realtime add table public.orders;

-- Pour se donner un compte admin depuis l'éditeur SQL Supabase, une fois inscrit :
-- update public.profiles set is_admin = true where email = 'ton-email@exemple.com';

-- Crée automatiquement un profil à chaque inscription
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email)
  values (new.id, new.email);
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Signalements de bugs / demandes d'aide envoyés depuis le site
create table if not exists public.bug_reports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  email text,
  message text not null,
  page_url text,
  status text not null default 'nouveau', -- nouveau | lu
  created_at timestamptz default now()
);

alter table public.bug_reports enable row level security;

-- N'importe qui (connecté ou non) peut envoyer un signalement
create policy "Envoi libre de signalements"
  on public.bug_reports for insert
  with check (true);

-- Seuls les admins peuvent les consulter
create policy "Admin voit les signalements"
  on public.bug_reports for select
  using (exists (
    select 1 from public.profiles
    where profiles.id = auth.uid() and profiles.is_admin = true
  ));

create policy "Admin modifie les signalements"
  on public.bug_reports for update
  using (exists (
    select 1 from public.profiles
    where profiles.id = auth.uid() and profiles.is_admin = true
  ));

-- Notifications temps réel pour l'admin
alter publication supabase_realtime add table public.bug_reports;

-- Lien d'acces (app, M3U, ou portail) transmis avec les identifiants
alter table public.orders add column if not exists access_link text;
alter table public.subscriptions add column if not exists access_link text;

-- Notifications visibles sur l'espace client
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  message text not null,
  read boolean not null default false,
  created_at timestamptz default now()
);

alter table public.notifications enable row level security;

create policy "Voir ses propres notifications"
  on public.notifications for select
  using (auth.uid() = user_id);

create policy "Marquer ses notifications comme lues"
  on public.notifications for update
  using (auth.uid() = user_id);

create policy "Insertion reservee au service role"
  on public.notifications for insert
  with check (auth.role() = 'service_role');

alter publication supabase_realtime add table public.notifications;

-- Temoignages clients affiches sur la page d'accueil
create table if not exists public.testimonials (
  id uuid primary key default gen_random_uuid(),
  author_name text not null,
  message text not null,
  rating int check (rating >= 1 and rating <= 5),
  created_at timestamptz default now()
);

alter table public.testimonials enable row level security;

-- Visible par tout le monde (contenu marketing public)
create policy "Temoignages visibles par tous"
  on public.testimonials for select
  using (true);

-- Ajout et suppression reserves aux admins
create policy "Admin ajoute des temoignages"
  on public.testimonials for insert
  with check (exists (
    select 1 from public.profiles
    where profiles.id = auth.uid() and profiles.is_admin = true
  ));

create policy "Admin supprime des temoignages"
  on public.testimonials for delete
  using (exists (
    select 1 from public.profiles
    where profiles.id = auth.uid() and profiles.is_admin = true
  ));

-- Les temoignages sont desormais soumis par les clients eux-memes
alter table public.testimonials add column if not exists user_id uuid references auth.users(id) on delete cascade;

drop policy if exists "Admin ajoute des temoignages" on public.testimonials;
drop policy if exists "Admin supprime des temoignages" on public.testimonials;

create policy "Client ajoute son propre temoignage"
  on public.testimonials for insert
  with check (auth.uid() = user_id);

create policy "Client ou admin supprime un temoignage"
  on public.testimonials for delete
  using (
    auth.uid() = user_id
    or exists (
      select 1 from public.profiles
      where profiles.id = auth.uid() and profiles.is_admin = true
    )
  );

-- Un seul avis par client
create unique index if not exists testimonials_user_id_unique
  on public.testimonials (user_id) where user_id is not null;

-- Demandes d'essai gratuit
create table if not exists public.trial_requests (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  message text,
  status text not null default 'en_attente',
  xtream_username text,
  xtream_password text,
  access_link text,
  admin_note text,
  created_at timestamptz default now(),
  processed_at timestamptz,
  processed_by uuid references auth.users(id)
);

alter table public.trial_requests enable row level security;

create policy "Envoi libre de demandes d'essai"
  on public.trial_requests for insert
  with check (true);

create policy "Admin voit les demandes d'essai"
  on public.trial_requests for select
  using (exists (
    select 1 from public.profiles
    where profiles.id = auth.uid() and profiles.is_admin = true
  ));

create policy "Admin modifie les demandes d'essai"
  on public.trial_requests for update
  using (exists (
    select 1 from public.profiles
    where profiles.id = auth.uid() and profiles.is_admin = true
  ));

alter publication supabase_realtime add table public.trial_requests;

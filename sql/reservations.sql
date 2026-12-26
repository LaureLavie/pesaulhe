CREATE EXTENSION IF NOT EXISTS btree_gist;
CREATE TABLE IF NOT EXISTS reservations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  logement text NOT NULL CHECK (logement IN ('roussanne','manseng-folies','gite')),
  arrivee date NOT NULL,
  depart date NOT NULL CHECK (depart > arrivee),
  nom text NOT NULL, email text NOT NULL, telephone text, details text,
  montant_centimes integer NOT NULL,
  statut text NOT NULL DEFAULT 'en_attente' CHECK (statut IN ('en_attente','payee')),
  expire_le timestamptz NOT NULL DEFAULT now() + interval '35 minutes',
  cree_le timestamptz NOT NULL DEFAULT now(),
  -- la base elle-même interdit deux séjours qui se chevauchent
  EXCLUDE USING gist (logement WITH =, daterange(arrivee, depart) WITH &&)
);

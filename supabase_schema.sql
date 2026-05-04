-- stories table: id (uuid), title, slug (unique), image_url, description, status (ongoing/completed), author, updated_at.
CREATE TABLE stories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  image_url TEXT,
  description TEXT,
  status TEXT DEFAULT 'ongoing' CHECK (status IN ('ongoing', 'completed')),
  author TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- chapters table: id (uuid), story_id (FK), chapter_number (float), title, content (for text/novels), images_url (text array for manga), created_at.
CREATE TABLE chapters (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  story_id UUID NOT NULL REFERENCES stories(id) ON DELETE CASCADE,
  chapter_number FLOAT NOT NULL,
  title TEXT,
  content TEXT, -- For novels
  images_url TEXT[], -- For manga (array of URLs)
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(story_id, chapter_number)
);

-- Trigger to update updated_at in stories when a new chapter is added
CREATE OR REPLACE FUNCTION update_story_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE stories 
  SET updated_at = now() 
  WHERE id = NEW.story_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER tr_update_story_timestamp
AFTER INSERT ON chapters
FOR EACH ROW
EXECUTE FUNCTION update_story_timestamp();

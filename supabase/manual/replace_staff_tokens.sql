-- New staff links for all hospitals. Run by hand in Supabase, SQL Editor, before or
-- after migration 0011. The old links and printed labels stop working at once.
--
-- The answer shows the new links. This is the only time they are shown: put them
-- straight into a password manager. Never into git, a chat, a report or a screenshot.
-- If they are lost, run this again.
--
-- The links are for the new site. The site of the branch master, until it is
-- replaced, opens the same token with "/" in place of "#". See docs/DB.md.
--
-- 32 random bytes each, made by the database. One statement: all are replaced or none.

update staff_tokens s
set token = encode(extensions.gen_random_bytes(32), 'hex'), created_at = now()
from locations l
where l.id = s.location_id
returning
  l.name as hospital,
  '/staff/' || case
    when l.name like 'Põhja-Eesti%' then 'perh'
    when l.name like 'Ida-Tallinna%' then 'ida-tallinna'
    when l.name like 'Lääne-Tallinna%' then 'laane-tallinna'
    when l.name like 'Tallinna Lastehaigla%' then 'lastehaigla'
    else 'emo'
  end || '#' || s.token as link;

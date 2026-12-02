alter table public.profiles
  add constraint profiles_full_name_length
    check (char_length(full_name) <= 120),
  add constraint profiles_phone_length
    check (phone is null or char_length(phone) <= 40),
  add constraint profiles_bio_length
    check (bio is null or char_length(bio) <= 1000);

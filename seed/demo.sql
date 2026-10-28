INSERT INTO tenants(id,name) VALUES ('11111111-1111-4111-8111-111111111111','Studio Demo'),('22222222-2222-4222-8222-222222222222','Harbor Shop') ON CONFLICT(id) DO NOTHING;
INSERT INTO sources(id,tenant_id,name,channel) VALUES
('33333333-3333-4333-8333-333333333331','11111111-1111-4111-8111-111111111111','Autumn collection','Paid social'),
('33333333-3333-4333-8333-333333333332','11111111-1111-4111-8111-111111111111','Creator newsletter','Email'),
('44444444-4444-4444-8444-444444444441','22222222-2222-4222-8222-222222222222','Harbor launch','Search'),
('44444444-4444-4444-8444-444444444442','22222222-2222-4222-8222-222222222222','Harbor newsletter','Email') ON CONFLICT(id) DO NOTHING;
INSERT INTO funnels(id,tenant_id,name,canvas)
SELECT id,tenant_id,name,jsonb_build_object('nodes',jsonb_build_array(
jsonb_build_object('id','ad','kind','ad','label','Campaign reach','sourceId',source_id,'position',jsonb_build_object('x',0,'y',130)),
jsonb_build_object('id','page','kind','page','label','Landing page','sourceId',source_id,'position',jsonb_build_object('x',310,'y',130)),
jsonb_build_object('id','lead','kind','lead','label','Interested leads','sourceId',source_id,'position',jsonb_build_object('x',620,'y',130)),
jsonb_build_object('id','sale','kind','sale','label','Completed sales','sourceId',source_id,'position',jsonb_build_object('x',930,'y',130))),
'edges',jsonb_build_array(jsonb_build_object('id','ad-page','source','ad','target','page'),jsonb_build_object('id','page-lead','source','page','target','lead'),jsonb_build_object('id','lead-sale','source','lead','target','sale')))
FROM (VALUES ('55555555-5555-4555-8555-555555555551'::uuid,'11111111-1111-4111-8111-111111111111'::uuid,'Autumn collection','33333333-3333-4333-8333-333333333331'),('55555555-5555-4555-8555-555555555552'::uuid,'22222222-2222-4222-8222-222222222222'::uuid,'Harbor launch','44444444-4444-4444-8444-444444444441')) AS f(id,tenant_id,name,source_id)
ON CONFLICT(id) DO NOTHING;

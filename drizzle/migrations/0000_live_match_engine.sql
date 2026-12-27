CREATE TABLE public.matches (id text primary key, title text not null, team_home text not null, team_away text not null, runs integer not null default 0, wickets integer not null default 0, legal_balls integer not null default 0, innings integer not null default 1, seq integer not null default 0, cycle integer not null default 1, target integer, last_ball_at timestamptz not null default now());
GRANT SELECT ON public.matches TO anon, authenticated; GRANT ALL ON public.matches TO service_role;
ALTER TABLE public.matches ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public match scores" ON public.matches FOR SELECT TO anon,authenticated USING (true);
CREATE TABLE public.balls (id bigint generated always as identity primary key, match_id text not null references public.matches(id), seq integer not null, cycle integer not null, innings integer not null, over_number integer not null, ball_number integer not null, runs integer not null, extras integer not null default 0, wicket boolean not null default false, legal boolean not null default true, batter text not null, bowler text not null, commentary text not null, ai_commentary text, total_runs integer not null, total_wickets integer not null, legal_balls integer not null, created_at timestamptz not null default now(), unique(match_id,seq));
CREATE INDEX balls_match_cycle_innings_idx ON public.balls(match_id,cycle,innings);
GRANT SELECT ON public.balls TO anon,authenticated; GRANT ALL ON public.balls TO service_role; GRANT USAGE,SELECT ON SEQUENCE public.balls_id_seq TO service_role;
ALTER TABLE public.balls ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public delivery feed" ON public.balls FOR SELECT TO anon,authenticated USING(true);
INSERT INTO public.matches(id,title,team_home,team_away) VALUES('demo','India vs Australia · T20 International','India','Australia');
CREATE OR REPLACE FUNCTION public.simulate_ball(p_match_id text) RETURNS public.balls LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE m public.matches; b public.balls; r integer; e integer := 0; w boolean; l boolean := true; bat text; bowl text; note text;
BEGIN
SELECT * INTO m FROM public.matches WHERE id=p_match_id FOR UPDATE;
IF NOT FOUND THEN RAISE EXCEPTION 'Match not found'; END IF;
IF m.last_ball_at > clock_timestamp()-interval '2800 milliseconds' THEN RETURN NULL; END IF;
IF m.legal_balls>=120 OR m.wickets>=10 THEN
IF m.innings=1 THEN m.target:=m.runs+1; m.innings:=2; ELSE m.innings:=1; m.cycle:=m.cycle+1; m.target:=NULL; END IF;
m.runs:=0; m.wickets:=0; m.legal_balls:=0;
ELSIF m.innings=2 AND m.target IS NOT NULL AND m.runs>=m.target THEN m.innings:=1; m.cycle:=m.cycle+1; m.target:=NULL; m.runs:=0; m.wickets:=0; m.legal_balls:=0;
END IF;
r := (ARRAY[0,1,1,2,4,6])[1+floor(random()*6)::integer]; w:=random()<0.035;
IF random()<0.055 THEN l:=false; e:=1; r:=0; w:=false; END IF;
IF w THEN r:=0; END IF;
bat:=CASE WHEN m.innings=1 THEN (ARRAY['Rohit Sharma','Virat Kohli','Suryakumar Yadav','Hardik Pandya','Ravindra Jadeja'])[1+least(m.wickets,4)] ELSE (ARRAY['Travis Head','Mitchell Marsh','Glenn Maxwell','Marcus Stoinis','Tim David'])[1+least(m.wickets,4)] END;
bowl:=CASE WHEN m.innings=1 THEN CASE WHEN (m.legal_balls/6)%2=0 THEN 'Pat Cummins' ELSE 'Josh Hazlewood' END ELSE CASE WHEN (m.legal_balls/6)%2=0 THEN 'Jasprit Bumrah' ELSE 'Arshdeep Singh' END END;
note:=CASE WHEN NOT l THEN 'Wide delivery. One extra added to the total.' WHEN w THEN 'WICKET! '||bat||' departs. A breakthrough for '||bowl||'.' WHEN r=6 THEN 'SIX! '||bat||' clears the rope with a confident strike.' WHEN r=4 THEN 'FOUR! '||bat||' finds the gap and the ball races to the boundary.' WHEN r=0 THEN 'A tidy delivery from '||bowl||'. No run.' ELSE bat||' picks up '||r||CASE WHEN r=1 THEN ' run.' ELSE ' runs.' END END;
INSERT INTO public.balls(match_id,seq,cycle,innings,over_number,ball_number,runs,extras,wicket,legal,batter,bowler,commentary,total_runs,total_wickets,legal_balls) VALUES(m.id,m.seq+1,m.cycle,m.innings,m.legal_balls/6+1,m.legal_balls%6+1,r,e,w,l,bat,bowl,note,m.runs+r+e,m.wickets+w::integer,m.legal_balls+l::integer) RETURNING * INTO b;
UPDATE public.matches SET seq=b.seq,cycle=m.cycle,innings=m.innings,target=m.target,runs=b.total_runs,wickets=b.total_wickets,legal_balls=b.legal_balls,last_ball_at=clock_timestamp() WHERE id=m.id;
RETURN b;
END $$;
REVOKE ALL ON FUNCTION public.simulate_ball(text) FROM public,anon,authenticated; GRANT EXECUTE ON FUNCTION public.simulate_ball(text) TO service_role;
ALTER PUBLICATION supabase_realtime ADD TABLE public.balls;
ALTER PUBLICATION supabase_realtime ADD TABLE public.matches;
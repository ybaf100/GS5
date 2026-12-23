"""로그의 영문 이름을 사이트에 보여 줄 한국어로 바꾸는 표."""

MOBS = {
    "skeleton": "스켈레톤", "warden": "워든", "creeper": "크리퍼", "zombie": "좀비",
    "enderman": "엔더맨", "iron_golem": "철 골렘", "spider": "거미", "husk": "허스크",
    "drowned": "드라운드", "blaze": "블레이즈", "hoglin": "호글린", "piglin": "피글린",
    "zombie_villager": "좀비 주민", "ghast": "가스트", "parched": "파치드",
    "zombified_piglin": "좀비화 피글린", "witch": "마녀", "phantom": "팬텀", "shulker": "셜커",
    "piglin_brute": "난폭한 피글린", "wither_skeleton": "위더 스켈레톤",
}
CAUSES = {"ender_pearl": "엔더 진주", "불탐": "불"}
HOW = {"player_attack": "직접 공격", "spear": "창", "fall": "낙하", "mob_attack": "몹 공격"}

# 도전과제: 게임 속 제목 대신 무엇을 해야 하는지를 적는다
ADVANCEMENTS = {
    "story/root": "제작대 만들기", "story/mine_stone": "조약돌 캐기",
    "story/upgrade_tools": "돌 곡괭이 만들기", "story/obtain_armor": "철 갑옷 얻기",
    "story/lava_bucket": "용암 양동이 채우기", "story/iron_tools": "철 곡괭이 만들기",
    "story/deflect_arrow": "방패로 투사체 막기", "story/shiny_gear": "다이아몬드 갑옷 얻기",
    "story/enchant_item": "마법 부여", "story/cure_zombie_villager": "좀비 주민 치료",
    "nether/return_to_sender": "화염구로 가스트 처치", "nether/explore_nether": "네더 바이옴 모두 탐험",
    "nether/brew_potion": "물약 양조", "nether/obtain_crying_obsidian": "우는 흑요석 얻기",
    "nether/loot_bastion": "보루 잔해 상자 열기", "nether/netherite_armor": "네더라이트 갑옷 모두 갖추기",
    "nether/get_wither_skull": "위더 스켈레톤 해골 얻기", "nether/fast_travel": "네더로 오버월드 7km 이동",
    "nether/summon_wither": "위더 소환", "nether/distract_piglin": "금으로 피글린 주의 끌기",
    "nether/ride_strider": "스트라이더 타기", "end/enter_end_gateway": "엔드 관문 통과",
    "end/levitate": "셜커에게 맞고 50칸 떠오르기", "end/kill_dragon": "엔더 드래곤 처치",
    "end/dragon_egg": "드래곤 알 얻기", "end/respawn_dragon": "엔더 드래곤 부활",
    "end/dragon_breath": "드래곤의 숨결 담기", "adventure/root": "무언가를 처치하거나 처치당하기",
    "adventure/kill_a_mob": "적대적 몹 처치", "adventure/sleep_in_bed": "침대에서 자기",
    "adventure/use_lodestone": "자석석에 나침반 쓰기", "adventure/trade": "주민과 거래",
    "adventure/shoot_arrow": "화살 명중", "adventure/avoid_vibration": "스컬크 감지체 몰래 지나가기",
    "adventure/voluntary_exile": "습격 대장 처치",
    "adventure/walk_on_powder_snow_with_leather_boots": "가죽 장화로 가루눈 위 걷기",
    "adventure/whos_the_pillager_now": "쇠뇌로 약탈자 처치",
    "adventure/trim_with_any_armor_pattern": "갑옷 장식하기", "adventure/salvage_sherd": "솔질로 도자기 조각 얻기",
    "adventure/revaulting": "불길한 금고 열기", "adventure/under_lock_and_key": "금고 열기",
    "adventure/ol_betsy": "쇠뇌 쏘기", "adventure/totem_of_undying": "불사의 토템으로 살아남기",
    "adventure/sniper_duel": "50칸 밖 스켈레톤 처치", "adventure/hero_of_the_village": "습격에서 마을 지키기",
    "adventure/throw_trident": "삼지창 던져 맞히기", "adventure/spear_many_mobs": "창으로 여러 몹 한 번에 찌르기",
    "adventure/kill_mob_near_sculk_catalyst": "스컬크 촉매 옆에서 몹 처치",
    "husbandry/root": "음식 먹기", "husbandry/plant_seed": "씨앗 심기",
    "husbandry/tame_an_animal": "동물 길들이기", "husbandry/make_a_sign_glow": "표지판 빛나게 하기",
    "husbandry/breed_an_animal": "동물 번식", "husbandry/place_dried_ghast_in_water": "마른 가스트를 물에 넣기",
    "husbandry/fishy_business": "물고기 낚기", "husbandry/axolotl_in_a_bucket": "아홀로틀 양동이에 담기",
    "husbandry/tactical_fishing": "양동이로 물고기 잡기", "husbandry/balanced_diet": "모든 음식 먹어 보기",
    "husbandry/allay_deliver_item_to_player": "알레이에게 아이템 받기",
}
# 아이템, 차원, 구조물 최초 기록과 같은 일이라 따로 세지 않는 도전과제
SAME = {
    "nether/root", "end/root", "story/mine_diamond", "story/smelt_iron", "story/form_obsidian",
    "nether/obtain_blaze_rod", "nether/obtain_ancient_debris", "end/elytra", "story/enter_the_nether",
    "story/enter_the_end", "story/follow_ender_eye", "nether/find_fortress", "nether/find_bastion",
    "end/find_end_city", "adventure/minecraft_trials_edition",
}
# 개인 연대기에 넣을 만큼 큰 구조물
LANDMARKS = {"요새", "엔드 도시", "고대 도시", "삼림 대저택", "바다 유적", "시련의 회당", "보루 잔해", "네더 요새"}


def structure(name):
    return "버려진 야영지" if name.startswith("abandoned_camp") else name

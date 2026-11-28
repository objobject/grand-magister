
import {monstersById} from "../../generated/indexes";

export interface MonsterDatum {
    id: number;
    name: string;
    level: number;
    xp: number;
    hp: number;
    nameSearchKey: string;
    titleSearchKey: string;
    isElite: boolean;
}

const constructMonstersData: () => MonsterDatum[] = () => {
    return Object.values(monstersById).map(mob => ({
        id: mob['monster_id'],
        name: mob['name'],
        level: mob['level'],
        xp: mob['xp_reward'],
        hp: mob['hp'],
        nameSearchKey: mob['name_search_key'],
        titleSearchKey: mob['title_search_key'],
        isElite: isElite(mob['name'])
    }))
}

const ELITE_MONSTER_NAMES = [
    "Adherent of Antharas, Skyla",
    "Betrayer of Urutu Freki",
    "Stakato Queen Zyrnna",
    "Bloody Lord Nurka",
    "Brae Orc Chief",
    "Cave Servant Lord Ishka",
    "Corsair Captain Kylon",
    "Demon Tempest",
    "Discarded Guardian",
    "Dread Avenger Kraven",
    "Envoy of Antharas, Nakondas",
    "Fairy Queen Timiniel",
    "Gargoyle Lord Sirocco",
    "Giant Wasteland Basilisk",
    "Handmaiden of Orfen",
    "Kaysha Herald Of Ikaros",
    "Madness Beast",
    "Malex Herald Of Dagoniel",
    "Necrosentinel Guard",
    "Patriarch Kuroboros",
    "Priest Of Kuroboros",
    "Rampage Golem Leader, Talos",
    "Red Eye Leader Trakia",
    "Soul Scavenger",
    "Sukar Wererat Chief",
    "Tiger Hornet",
    "Titan's Creation, Premo Prime",
    "Tracker Sharuk",
    "Varikan Brigand Leader",
    "Vrykolakas",
    "White Fang"
];

const isElite = (monsterName: string) => {
    return ELITE_MONSTER_NAMES.some(name => name === monsterName);
}

export const MONSTERS_DATA: MonsterDatum[] = constructMonstersData();

export const MONSTERS_DATA_DICTIONARY: Record<string, MonsterDatum> = MONSTERS_DATA.reduce((dict, curr) => {
    dict[curr.id] = curr;
    return dict;
}, {});
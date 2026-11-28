
import {monstersById} from "../../generated/indexes";

export interface MonsterDatum {
    id: number;
    name: string;
    level: number;
    xp: number;
    hp: number;
    nameSearchKey: string;
    titleSearchKey: string;

}

const constructMonstersData: () => MonsterDatum[] = () => {
    return Object.values(monstersById).map(mob => ({
        id: mob['monster_id'],
        name: mob['name'],
        level: mob['level'],
        xp: mob['xp_reward'],
        hp: mob['hp'],
        nameSearchKey: mob['name_search_key'],
        titleSearchKey: mob['title_search_key']
    }))
}

export const MONSTERS_DATA: MonsterDatum[] = constructMonstersData();

export const MONSTERS_DATA_DICTIONARY: Record<string, MonsterDatum> = MONSTERS_DATA.reduce((dict, curr) => {
    dict[curr.id] = curr;
    return dict;
}, {});
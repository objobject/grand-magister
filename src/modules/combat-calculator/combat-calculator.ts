import {calculateMagicalDamage, calculatePhysicalDamage, MagicalShotType, PhysicalShotType} from "./combat.js";
import {monsters} from "../../generated/monsters.js";
import {monsterDrops, monsterSpoils } from "../../generated/relationships.js";

const PLAYER_TEST_STATS: PlayerInputStats = {
    level: 10,
    magicAttack: 36,
    physAttack: 23,
    skillPower: 15,
    skillMp: 10,
    recastTimeS: 3,
    attackSpeed: 295,
    allowedMaxAutoAttacks: 1,
    allowedLevelDifference: [-5, 5],
    shotType: 'none' as MagicalShotType,
    physShotType: 'none' as PhysicalShotType,
    combatType: 'spells'
};

type PlayerInputStats = {
    level: number,
    magicAttack: number;
    physAttack: number;
    skillPower: number;
    skillMp: number;
    recastTimeS: number;
    attackSpeed: number;
    allowedMaxAutoAttacks: number;
    allowedLevelDifference: [number, number];
    shotType: MagicalShotType;
    physShotType: PhysicalShotType;
    combatType: 'spells' | 'attack_only'
}

type MonsterInputStats = {
    hp: number;
    hpRegen: number;
    magicDefense: number;
    physDefense: number;
}

type VersusResults = {
    skillHitsRequired: number;
    lastHitsRequired: number;
    manaUsed: number;
}

const versus = (player: PlayerInputStats, monster: MonsterInputStats): VersusResults => {
    let skillHitsRequired = 0;
    let lastHitsRequired = 0;

    const skillDmg = calculateMagicalDamage({
        monsterMagicalDefense: monster.magicDefense,
        magicalAttack: player.magicAttack,
        skillPower: player.skillPower,
        shotType: player.shotType
    });

    const attackDamage = calculatePhysicalDamage({
        playerLevel: player.level,
        monsterPhysicalDefense: monster.physDefense,
        physicalAttack: player.physAttack,
        skillPower: 1,
        shotType: player.physShotType
    });

    if (player.combatType === 'spells') {
        skillHitsRequired = Math.trunc(monster.hp / skillDmg.damage);
        lastHitsRequired = 0;

        const monsterHpAfterSkills = monster.hp - (skillHitsRequired * skillDmg.damage) + (monster.hpRegen * ((skillHitsRequired === 1 ? 0 : skillHitsRequired - 1)) * (player.recastTimeS / 3));

        if (monsterHpAfterSkills >= 0) {
            lastHitsRequired = monsterHpAfterSkills / attackDamage.damage;

            if (lastHitsRequired > player.allowedMaxAutoAttacks) {
                skillHitsRequired += 1;
                lastHitsRequired = 0;
            }
        }
    }
    if (player.combatType === 'attack_only') {
        lastHitsRequired = Math.ceil(monster.hp / attackDamage.damage);
    }

    return {
        skillHitsRequired,
        lastHitsRequired: Math.ceil(lastHitsRequired),
        manaUsed: skillHitsRequired * player.skillMp
    }
}

const adenaMap:Record<number, number> = {};
monsterDrops.filter(drop => drop['item_name'].toLowerCase() === 'adena').forEach(drop => {
    const avgAdena = (drop['raw_text'].match(/\d+\s-\s\d+/)?.[0] as string).split(' - ').map(e => +e).reduce((prev, curr) => {return prev + curr}, 0) / 2 *0.7;
    adenaMap[drop['monster_id']] = avgAdena;
});

const monsterSpoilss = monsterSpoils.reduce((prev, curr)  => {
    // @ts-ignore
    if (prev[curr.monster_id] == undefined) {
        // @ts-ignore
        prev[curr.monster_id] = 0;
    }

    const spoilChance = +curr.raw_text.match(/\d+\.\d+/)?.[0];

    prev[curr.monster_id] += spoilChance;
    return prev;
}, {} as Record<String, number>)


console.table(monsters.filter(monster => {
    const monLevel = monster['level'];

    const withinLevel = monLevel >= PLAYER_TEST_STATS.level + PLAYER_TEST_STATS.allowedLevelDifference[0] && monLevel <= PLAYER_TEST_STATS.level + PLAYER_TEST_STATS.allowedLevelDifference[1];

    return withinLevel;
}).map(monster => {
    const versusResults = versus(PLAYER_TEST_STATS, {
        magicDefense: monster['magic_defense'],
        physDefense: monster['physical_defense'],
        hp: monster['hp'],
        hpRegen: monster['hp_regen'],
    })
    const lvlDiff = PLAYER_TEST_STATS.level - monster['level'];
    const monsterXp = monster['xp_reward'] * Math.pow(0.91, lvlDiff > 0 ? lvlDiff : 0);
    console.log(monster['name'], lvlDiff, monster['xp_reward'], monsterXp)
    return {
        monster_raw: monster,
        monster: monster['name'],
        level: monster['level'],
        adenaProfitPer: PLAYER_TEST_STATS.shotType !== 'none' ? (adenaMap[monster['monster_id']] || 0) - (versusResults.skillHitsRequired * (PLAYER_TEST_STATS.shotType === 'spiritshot' ? 34 : 80)): adenaMap[monster['monster_id']],
        exp: `${Math.trunc(monsterXp)} XP`,
        monsterSpeed: monster['speed'],
        hpRegen: monster['hp_regen'],
        xpPerHit: monsterXp / versusResults.lastHitsRequired,
        xpPerMana: monsterXp / versusResults.manaUsed,
        spoilChanceTotal: monsterSpoilss[monster['monster_id']],
        ...versusResults
    }
})
    .filter(i => {
        const isPositiveAdena = i.adenaProfitPer! > 0;

        if (PLAYER_TEST_STATS.combatType === 'attack_only') {
            return i.lastHitsRequired <= PLAYER_TEST_STATS.allowedMaxAutoAttacks;
        }

        return isPositiveAdena;
    })
    .toSorted((a, b) => {
    if (PLAYER_TEST_STATS.combatType === 'spells') {
        return a.xpPerMana - b.xpPerMana || b.monster_raw['speed'] - a.monster_raw['speed'] || b.monster_raw['hp_regen'] - a.monster_raw['hp_regen'] ;
    }
    if (PLAYER_TEST_STATS.combatType === 'attack_only') {
        return a.xpPerHit - b.xpPerHit || b.monster_raw['speed'] - a.monster_raw['speed'] || b.monster_raw['hp_regen'] - a.monster_raw['hp_regen'] ;
    }

    return 1;
}));
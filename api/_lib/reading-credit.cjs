'use strict';
// One-time accommodation. Dates are HK calendar dates; this never creates a score,
// an attempt, a recording or research evidence. A reset gets a new owner ID.
async function readingCredit(pool, actor, ownerId) {
  if (actor?.role!=='student'||actor.isTest||actor.grade!==6||actor.learningScope==='all-grades'||!ownerId) return null;
  try {
    const {rows}=await pool.query(`SELECT completed_on::text AS day, reward_days, all_four_on::text AS all_four, bonus_daily
      FROM reading_credit_20261217 WHERE owner_id=$1`,[ownerId]);
    if (!rows.length) return null;
    const row=rows[0];
    const rewardDays=Array.isArray(row.reward_days)?row.reward_days:[];
    const bonusDaily=row.all_four?Math.max(0,Math.min(1,Number(row.bonus_daily)||0)):0;
    return {day:row.day, days:rewardDays, bonusDaily, unlocked:row.all_four ? 1+rewardDays.length+bonusDaily : 0};
  } catch (error) {
    // Environments without the historic school cohort have no backfill.
    if (error?.code==='42P01') return null;
    throw error;
  }
}
module.exports={readingCredit};

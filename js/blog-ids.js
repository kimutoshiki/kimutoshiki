// Public links issued before the external editor can round-trip an ID.
const published = [
  ["post-20261226-45","大中小フレンズの出店に参加させていただきました"],
  ["post-20261216-46","きこえの学校　ライシャワー学園に見学に行かせていただきました"],
  ["post-20261213-47","佐賀移住フェアに参加しました"],
  ["post-20261213-48","日本教職大学院研究大会で発表の機会をいただきました"],
  ["post-20261211-49","横浜市立永田台小学校の研究発表会に参加しました"],
  ["post-20261211-50","品川区立大井第一小学校の探究発表会に参加しました"],
  ["post-20261209-51","健大高崎高校で授業をさせていただきました"],
  ["post-20261206-52","早稲田大学教職大学院稲門会に参加しました"],
  ["post-20261129-53","防災子どもまつりに参加しました"],
  ["post-20261128-54","早稲田大学教育会に参加しました"],
  ["post-20261127-55","佐賀県首都圏事務所の交流会に参加させていただきました"],
  ["post-20261124-56","六大学校友会佐賀県支部に参加させていただきました"],
  ["post-20261114-57","地理学ゼミの巡検に参加しました"],
  ["post-20261113-58","智辯学園和歌山小学校で授業をさせていただきました"],
  ["post-20261110-59","日本文理大付属高校で授業をさせていただきました"],
  ["post-20261107-60","東京はがき新聞研究会に参加させていただきました"],
  ["post-20261104-61","唐津くんちを経て"],
  ["post-20261030-62","学校臨床実習が終了しました"],
  ["post-20261025-63","全国社会科教育学会に参加しました"],
  ["post-20261018-64","稲門祭のお手伝いをさせていただきました"],
  ["post-20261003-65","佐賀稲門会の集まりに参加させていただきました"],
  ["post-20260928-66","早稲田実業高等学校に参観させていただきました"],
  ["post-20260901-67","学校臨床実習が開始されました"],
  ["post-20260822-68","甲子園の決勝を観戦させていただきました"],
  ["post-20260810-1","学生寮のメンバーで富士登山に行きました！"],
  ["post-20260805-2","夏期集中講義を受けて（UDL）"],
  ["post-20260801-3","万福寺盆踊りのボランティアに参加しました"],
  ["post-20260724-4","早稲田大学教職大学院　佐賀ツアーを開催しました！"],
  ["post-20260720-5","東京都大田区子どもフェスタのボランティアに参加しました！"],
  ["post-20260718-6","千代ケ丘小夏祭りボランティアに参加しました"],
  ["post-20260716-7","千代ヶ丘小学校にて出前授業を行いました"],
  ["post-20260615-8","生成AIリテラシー検定（2026年1月）を受験しました。"],
  ["post-20260603-9","台風６号の休校対応について"],
  ["post-20260526-10","生成AIによって出力された情報の鵜呑みについて"],
  ["post-20260525-11","ITパスポート試験に合格しました。"],
  ["post-20260524-12","第63回 本庄～早稲田 100キロハイクを経て"],
  ["post-20260513-13","東京ビッグサイトにて開催された第17回教育総合展 EDIXに参加しました。"],
  ["post-20260513-14","思考のタイプについて"],
  ["post-20260512-15","生成AIとの付き合い方について"],
  ["post-20260507-16","都内某中学校への授業参観を経て"],
  ["post-20260505-17","第10回サムライフェスにボランティアで参加しました。(福島県南相馬市)"],
  ["post-20260501-18","7/22-24 早稲田大学教職大学院 佐賀ツアーを主催します。"],
  ["post-20260411-19","一般社団法人ここから未来シンポジウム「「指導死」誕生から20年目を迎えて～学校は安全な場所になったのか〜」 に参加しました。"],
  ["post-20260410-20","LinkedInを始めました"],
  ["post-20260314-21","自治会の防災講座に参加しました。"],
  ["post-20260311-22","旧石巻市立大川小学校を訪れて"],
  ["post-20260226-23","佐賀大学大学院学校教育学研究科（教職大学院） 研究成果発表会Ⅲ・Ⅳに参加しました"],
  ["post-20260222-24","1泊5日インド旅行を経て"],
  ["post-20260211-25","「和歌山幼保小教育フェア」に参加しました"],
  ["post-20260210-26","就実小学校　探究の、その先へ ― 第3回授業研究発表会に参加しました"],
  ["post-20260208-27","学校臨床実習Ⅲ報告会に参加しました"],
  ["post-20260131-28","令和7年度 東京学芸大学附属小金井小学校 研究発表会「学びを創る：一人一人が本質を味わう授業づくり」(公開授業研究会)に参加しました"],
  ["post-20260130-29","新宿区立戸塚第一小学校 令和５・６・７年度 文部科学省 国立教育政策研究所 教育課程実践検証協力校 研究発表会に参加しました"],
  ["post-20260114-30","学校臨床実習Ⅰ報告会でポスター発表を行いました"],
  ["post-20260111-31","第22回 教職大学院稲門会大会に参加しました"],
  ["post-20250101-32","2026年"],
  ["post-20251207-33","対話型ワークショップ「アフリカ塾2025」に参加しました。"],
  ["post-20251204-34","早稲田から、日本の未来を語ろう「早稲田政治祭2025」に参加しました。"],
  ["post-20251129-35","映画『金髪』を鑑賞して"],
  ["post-20251122-36","明星学園小学校・中学校 公開研究会『繋いでいくもの、創り上げていくもの』に参加しました"],
  ["post-20251121-37","洗足学園小学校 Open Day 2025「主体的に学ぶ子どもの姿」に参加しました。"],
  ["post-20251120-38","東京都主催 「育業」出前講座（講師：小島よしお氏）に参加しました"],
  ["post-20250729-39","文部科学省「生成AIの利用に関する夏季公開学習会」"],
  ["post-20250715-40","生成AIパスポート試験合格"],
  ["post-20250707-41","教育情報化コーディネータ3級合格"],
  ["post-20250705-42","千葉大学教育学部附属小学校での学び"],
  ["post-20250615-43","筑波大学附属小学校参観"],
  ["post-20250603-44","ホームページ開設にあたって"]
];

// The editor has no ID field. Give exact matches first choice, even if the
// editor inserted another article with the same date earlier in the list.
const compact = title => title.normalize('NFKC').trim().replace(/\s+/g, ' ');
const day = date => date.replace(/^(\d{4})[./-](\d{1,2})[./-](\d{1,2})$/,
  (_, y, m, d) => y + m.padStart(2, '0') + d.padStart(2, '0'));
const entries = published.map(([id, title]) => ({id, date:id.split('-')[1], title:compact(title)}));

function titleKey(title) {
  let key = 0;
  for (const ch of title) key = (Math.imul(key, 31) + ch.codePointAt(0)) >>> 0;
  return key.toString(36);
}

export function articleIds(posts) {
  const rows = posts.map(p => ({id:p.id || '', date:day(p.date), title:compact(p.title)}));
  const used = new Set(rows.map(p => p.id).filter(Boolean));
  const available = () => entries.filter(entry => !used.has(entry.id));
  function restore(match) {
    for (const row of rows) {
      if (row.id) continue;
      const matches = available().filter(entry => match(row, entry));
      if (matches.length !== 1) continue;
      row.id = matches[0].id;
      used.add(row.id);
    }
  }
  restore((a,b) => a.date === b.date && a.title === b.title);
  // A corrected date or a renamed title can still be linked unambiguously.
  restore((a,b) => a.title === b.title && rows.filter(p => p.title === a.title).length === 1);
  restore((a,b) => a.date === b.date && rows.filter(p => !p.id && p.date === a.date).length === 1);
  return rows.map(row => {
    if (row.id) return row.id;
    // Neither sorting, inserting on the same day, nor editing the body should
    // change the address of a newly published post.
    const base = 'post-' + (/^\d{8}$/.test(row.date) ? row.date : 'undated') + '-t' + titleKey(row.title);
    let id = base;
    for (let n=2; used.has(id); n++) id = base + '-' + n;
    used.add(id);
    return id;
  });
}

export function identifyArticles(doc) {
  const items = [...doc.querySelectorAll('.blog-posts > .blog-item')];
  if (items.some(item => !item.id)) {
    const ids = articleIds(items.map(item => ({
      id: item.id,
      date: item.querySelector('.blog-date')?.textContent.trim() || '',
      title: item.querySelector('.blog-title')?.textContent.trim() || ''
    })));
    items.forEach((item,i) => { item.id = ids[i]; });
  }
  return items;
}

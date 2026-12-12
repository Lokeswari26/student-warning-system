const names = "Aisha,Rahul,Mei,Liam,Priya,Omar,Sofia,Arjun,Noah,Zara,Kiran,Elena,Dev,Hana,Lucas,Ananya,Yusuf,Chloe,Vikram,Amara,Ethan,Neha,Mateo,Fatima,Rohan,Isla,Kofi,Divya,Jonas,Leila,Aditya,Maya,Tariq,Sneha,Oscar,Ines,Nikhil,Ava,Samir,Tara".split(",");
const courses = ["Computing", "Physics", "Business", "Design"];

export function makeStudents(now = Date.now()) {
  const due = (h) => now + h * 36e5;
  const special = {
    Aisha: { normal: 6, logins: [6, 5, 3, 1], missed: 3, late: 2, hard: 1, due: due(9) },
    Omar: { logins: [5, 5, 3, 2], missed: 3, late: 2, due: due(26), course: "Business" },
    Priya: { normal: 2, logins: [2, 2, 2, 2], missed: 0, late: 0, hard: 0, due: due(40), course: "Design" },
    Liam: { normal: 6, logins: [6, 5, 4, 2] },
    Dev: { logins: [5, 4, 4, 3], missed: 3, late: 2 },
    Kiran: { normal: 2, logins: [2, 2, 2, 2] },
    Aditya: { normal: 6, logins: [6, 6, 5, 2], missed: 2, late: 2, hard: 0, due: due(14), course: "Computing" },
  };
  for (const n of ["Elena", "Hana", "Lucas", "Ananya", "Yusuf", "Chloe"]) special[n] = { late: 1 };
  return names.map((name, i) => ({
    name, course: courses[Math.floor(i / 10)], normal: 5, logins: [5, 5, 4, 5],
    missed: 0, late: 0, hard: 0, age: 0, stage: "new", contacted: false, due: due(48), log: [],
    ...special[name],
  }));
}
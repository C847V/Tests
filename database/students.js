// /database/students.js

// This is a mock database of students.
// In a real application, this data would come from a server API.

export const studentsDB = [
    {
        id: 1,
        name: "田中 太郎 (Tanaka Taro)",
        readingWriting: 85,
        calculation: 90,
        sessions: 25,
        affiliation: "東京センター (Tokyo Center)",
        dob: "1950-04-15",
        age: 74,
        startDate: "2023-01-10",
        testDate: "2023-01-05",
        careLevel: "要介護2",
        diagnosis: "軽度認知障害の疑い (Suspicion of Mild Cognitive Impairment)",
        testHistory: [
            { date: "2023-01-05", fab: 15, mmse: 25 },
            { date: "2023-04-10", fab: 1, mmse: 26 },
            { date: "2023-07-12", fab: 16, mmse: 27 }
        ]
    },
    {
        id: 2,
        name: "鈴木 花子 (Suzuki Hanako)",
        readingWriting: 92,
        calculation: 88,
        sessions: 30,
        affiliation: "大阪センター (Osaka Center)",
        dob: "1948-11-22",
        age: 75,
        startDate: "2022-11-05",
        testDate: "2022-11-01",
        careLevel: "要支援1",
        diagnosis: "年齢相応の記憶力低下 (Age-appropriate memory decline)",
        testHistory: [
            { date: "2022-11-01", fab: 17, mmse: 28 },
            { date: "2023-02-05", fab: 17, mmse: 28 },
            { date: "2023-05-08", fab: 18, mmse: 29 }
        ]
    },
    {
        id: 3,
        name: "佐藤 一郎 (Sato Ichiro)",
        readingWriting: 78,
        calculation: 75,
        sessions: 40,
        affiliation: "名古屋センター (Nagoya Center)",
        dob: "1945-07-30",
        age: 78,
        startDate: "2023-03-20",
        testDate: "2023-03-15",
        careLevel: "要介護3",
        diagnosis: "アルツハイマー型認知症 (Alzheimer's disease)",
        testHistory: [
            { date: "2023-03-15", fab: 12, mmse: 20 },
            { date: "2023-06-20", fab: 11, mmse: 19 },
            { date: "2023-09-18", fab: 12, mmse: 20 }
        ]
    },
    {
        id: 4,
        name: "高橋 美咲 (Takahashi Misaki)",
        readingWriting: 95,
        calculation: 98,
        sessions: 15,
        affiliation: "福岡センター (Fukuoka Center)",
        dob: "1955-02-10",
        age: 69,
        startDate: "2023-08-01",
        testDate: "2023-07-28",
        careLevel: "自立",
        diagnosis: "予防的介入 (Preventive intervention)",
        testHistory: [
            { date: "2023-07-28", fab: 18, mmse: 30 },
            { date: "2023-10-25", fab: 18, mmse: 30 }
        ]
    },
    {
        id: 5,
        name: "渡辺 健太 (Watanabe Kenta)",
        readingWriting: 80,
        calculation: 82,
        sessions: 22,
        affiliation: "札幌センター (Sapporo Center)",
        dob: "1952-09-05",
        age: 71,
        startDate: "2023-02-18",
        testDate: "2023-02-12",
        careLevel: "要介護1",
        diagnosis: "血管性認知症の初期段階 (Early stage of vascular dementia)",
        testHistory: [
            { date: "2023-02-12", fab: 14, mmse: 24 },
            { date: "2023-05-15", fab: 15, mmse: 24 }
        ]
    },
    {
        id: 6,
        name: "伊藤 さくら (Ito Sakura)",
        readingWriting: 88,
        calculation: 91,
        sessions: 28,
        affiliation: "東京センター (Tokyo Center)",
        dob: "1953-03-25",
        age: 71,
        startDate: "2022-12-15",
        testDate: "2022-12-10",
        careLevel: "要支援2",
        diagnosis: "主観的認知機能低下 (Subjective cognitive decline)",
        testHistory: [
            { date: "2022-12-10", fab: 16, mmse: 27 },
            { date: "2023-03-12", fab: 17, mmse: 27 }
        ]
    },
    {
        id: 7,
        name: "中村 大輔 (Nakamura Daisuke)",
        readingWriting: 75,
        calculation: 70,
        sessions: 35,
        affiliation: "大阪センター (Osaka Center)",
        dob: "1947-06-12",
        age: 77,
        startDate: "2023-05-22",
        testDate: "2023-05-18",
        careLevel: "要介護4",
        diagnosis: "レビー小体型認知症 (Dementia with Lewy bodies)",
        testHistory: [
            { date: "2023-05-18", fab: 10, mmse: 18 },
            { date: "2023-08-20", fab: 10, mmse: 17 }
        ]
    },
    {
        id: 8,
        name: "小林 あゆみ (Kobayashi Ayumi)",
        readingWriting: 90,
        calculation: 94,
        sessions: 18,
        affiliation: "名古屋センター (Nagoya Center)",
        dob: "1956-10-08",
        age: 67,
        startDate: "2023-09-11",
        testDate: "2023-09-05",
        careLevel: "自立",
        diagnosis: "健常 (Healthy)",
        testHistory: [
            { date: "2023-09-05", fab: 18, mmse: 29 }
        ]
    },
    {
        id: 9,
        name: "加藤 雄大 (Kato Yudai)",
        readingWriting: 83,
        calculation: 85,
        sessions: 20,
        affiliation: "福岡センター (Fukuoka Center)",
        dob: "1951-01-19",
        age: 73,
        startDate: "2023-04-03",
        testDate: "2023-03-29",
        careLevel: "要介護1",
        diagnosis: "軽度認知障害の疑い (Suspicion of Mild Cognitive Impairment)",
        testHistory: [
            { date: "2023-03-29", fab: 15, mmse: 26 }
        ]
    },
    {
        id: 10,
        name: "吉田 恵子 (Yoshida Keiko)",
        readingWriting: 86,
        calculation: 89,
        sessions: 26,
        affiliation: "札幌センター (Sapporo Center)",
        dob: "1949-08-31",
        age: 74,
        startDate: "2023-06-01",
        testDate: "2023-05-25",
        careLevel: "要支援2",
        diagnosis: "年齢相応の記憶力低下 (Age-appropriate memory decline)",
        testHistory: [
            { date: "2023-05-25", fab: 17, mmse: 28 }
        ]
    }
];
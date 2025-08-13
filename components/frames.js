// /components/frames.js

/**
 * Возвращает массив с данными о рамках для фотографий.
 * @returns {Array<object>}
 */
export function getFrameTemplates() {
    const frameNames = [
        'お花畑',
        'ガーランド（旗）',
        'カラフルな風船',
        'クリップと写真フレーム',
        'たんぽぽ',
        'ピンクのテープ',
        'ピンクのリボン',
        '木の額縁',
        '桜フレーム',
        '植物',
        '水色のテープ',
        '水色のリボン',
        '街',
        '金の額縁',
        '鳥と蝶々'
    ];

    return frameNames.map(name => ({
        name: name,
        url: `assets/photo_frame/${name}.svg`,
        previewUrl: `assets/photo_frame/${name}.svg`
    }));
}
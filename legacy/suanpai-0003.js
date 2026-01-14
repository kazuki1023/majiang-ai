/*
 *  SuanPai 0003
 *    - 新規追加
 *    - 捨て牌、副露牌、ドラ表示牌、自身の手牌の牌数をカウントする
 */
"use strict";

/**
 * 算牌クラス（捨て牌、副露牌、ドラ表示牌、自身の手牌の牌数をカウントする）
 */
module.exports = class SuanPai {

    /**
     * 算牌クラスのコンストラクタ
     * @param {Object} hongpai - 赤牌の設定（m: 萬子の赤牌数, p: 筒子の赤牌数, s: 索子の赤牌数）
     */
    constructor(hongpai) {

        this._paishu = {
            m: [hongpai.m, 4,4,4,4,4,4,4,4,4],
            p: [hongpai.p, 4,4,4,4,4,4,4,4,4],
            s: [hongpai.s, 4,4,4,4,4,4,4,4,4],
            z: [        0, 4,4,4,4,4,4,4]
        };
        this._zhuangfeng;
        this._menfeng;
    }

    /**
     * 指定された牌の残り枚数を1枚減らす
     * @param {string} p - 牌（例: "m1", "p5", "z1"）
     */
    decrease(p) {
        this._paishu[p[0]][p[1]]--;
        if (p[1] == 0) this._paishu[p[0]][5]--;
    }

    /**
     * 配牌時の処理（ドラ表示牌と自身の手牌をカウントから除外）
     * @param {Object} qipai - 配牌情報（zhuangfeng, baopai, shoupai）
     * @param {number} menfeng - 自風（0: 東, 1: 南, 2: 西, 3: 北）
     */
    qipai(qipai, menfeng) {

        this._zhuangfeng = qipai.zhuangfeng
        this._menfeng    = menfeng;

        this.decrease(qipai.baopai);

        let paistr = qipai.shoupai[menfeng];
        for (let suitstr of paistr.match(/[mpsz]\d[\d\+\=\-]*/g) || []) {
            let s = suitstr[0];
            for (let n of suitstr.match(/\d/g)) {
                this.decrease(s+n);
            }
        }
    }

    /**
     * 自摸時の処理（自身の自摸牌をカウントから除外）
     * @param {Object} zimo - 自摸情報（l: プレイヤー番号, p: 牌）
     */
    zimo(zimo) {
        if (zimo.l == this._menfeng) this.decrease(zimo.p);
    }

    /**
     * 打牌時の処理（他家の打牌をカウントから除外）
     * @param {Object} dapai - 打牌情報（l: プレイヤー番号, p: 牌）
     */
    dapai(dapai) {
        if (dapai.l != this._menfeng) this.decrease(dapai.p);
    }

    /**
     * 副露時の処理（他家の副露牌をカウントから除外）
     * @param {Object} fulou - 副露情報（l: プレイヤー番号, m: 面子）
     */
    fulou(fulou) {
        if (fulou.l != this._menfeng) {
            let s = fulou.m[0];
            for (let n of fulou.m.match(/\d(?![\+\=\-])/g)) {
                this.decrease(s+n);
            }
        }
    }

    /**
     * 槓時の処理（他家の槓牌をカウントから除外）
     * @param {Object} gang - 槓情報（l: プレイヤー番号, m: 面子）
     */
    gang(gang) {
        if (gang.l != this._menfeng) {
            if (gang.m.match(/^[mpsz]\d{4}$/)) {
                let s = gang.m[0];
                for (let n of gang.m.match(/\d/g)) {
                    this.decrease(s+n);
                }
            }
            else {
                let s = gang.m[0], n = gang.m.substr(-1);
                this.decrease(s+n);
            }
        }
    }

    /**
     * 開槓時の処理（ドラ表示牌をカウントから除外）
     * @param {Object} kaigang - 開槓情報（baopai: ドラ表示牌）
     */
    kaigang(kaigang) {
        this.decrease(kaigang.baopai);
    }
}

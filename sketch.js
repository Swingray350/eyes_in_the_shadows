//可変値
let frameScale = 25; //フレームのサイズ(絶対値)
let eyeScale = 10; //目のサイズ(フレームサイズに対する相対値)
let eyeXrange = 11; //x方向の移動範囲レベル
let eyeYrange = 6; //y方向の移動範囲レベル
let eyeNumRate = 0.8; //枠数に対する目の数の割合
let eyeReactionDistance = 300; //目が開くマウスとの距離
let eyeNum; //目の数
//枠組みの中でランダムに生成する
//その枠組みのサイズ
let xnum = 0; //枠組みの列数
let ynum = 0; //枠組みの行数
let fsx; //枠組みの横幅 frame size x
let fsy; //枠組みの縦幅 frame size y
let esSur = frameScale / eyeScale; //eye size surplus
let esx = 11 * eyeScale; //目の横幅 eye size x
let esy = 6 * eyeScale; //目の縦幅 eye size y
let exr = eyeXrange * eyeScale; //黒目のx方向の移動範囲 eye_x_range
let eyr = (eyeYrange / 10) * eyeScale; //黒目のy方向の移動範囲 eye_y_range
let frameStatus; //その枠に置けるか置けないか判定するための情報 [x][y] 0:置ける,>0:置けない
let frameNum; //枠の数
let isReseted; //目を閉じているときにposSetを発動する回数の上限を一回にするため
let lookingTime; // 連続で目を開いている残り時間 =0:瞬き中,=1～:目を開けている
let closingTime; //連続で目を閉じているべき残り時間 =0;通常動作,=1～:目を閉じ続けている
let openLate; //目を開けるまでの遅延
let eyePos; //eye position [eyeNum][3] 0:座標x,1:座標y,2:住所x,3:住所y
let eyelidY; //瞼の開き具合＝円の縦幅
//枠組みのサイズを設定する関数
function frameSet() {
    // 極小ウィンドウ時の0除算を防ぐため、列数・行数は最低1以上にする
    xnum = max(1, floor(width / ((esx * esSur) / 2)));
    ynum = max(1, floor(height / ((esy * esSur) / 2)));
    fsx = width / (xnum + 1); //(フレームサイズ)＝(縦,横幅)/(行,列数)
    fsy = height / (ynum + 1);
    // Javaのnew float[][]と同様に、未初期化(undefined)を防ぐため0で埋める
    frameStatus = Array.from(new Array(xnum), () => new Array(ynum).fill(0));
    frameNum = xnum * ynum; //println("xnum:",xnum,",ynum:",ynum);
}
function posSet(num, mode) {
    //枠を[0][0]から順に一列のリストとして番号を振る＝リスト番号
    //枠の場所の情報＝住所
    let x = 0; //住所x
    let y = 0; //住所y
    //モード1なら、これまで占有していた住所をリセット
    if (mode == 1) {
        //eyePosからnumの住所を取り出す
        x = floor(eyePos[num][2]);
        y = floor(eyePos[num][3]); //自身と周囲8枠の住所を空ける
        for (let dy = -1; dy <= 1; dy++) {
            for (let dx = -1; dx <= 1; dx++) {
                //枠が配列の範囲内なら-1
                if (
                    x + dx >= 0 &&
                    x + dx <= xnum - 1 &&
                    y + dy >= 0 &&
                    y + dy <= ynum - 1
                ) {
                    frameStatus[x + dx][y + dy] -= 1;
                }
            }
        }
    } //0の枠数を数える
    let zeroNum = 0; //中身が0＝空いている枠の数
    let zeroList = Array.from(new Array(frameNum), () => new Array(2).fill(0)); //[枠の即席ナンバリング][住所] 0:x,1:y
    for (let ln = 0; ln < frameNum; ln++) {
        //ln:list number
        x = ln % xnum;
        y = floor(ln / xnum);
        if (frameStatus[x][y] == 0) {
            //空き住所リストに即席ナンバリングと住所xyを登録
            zeroList[zeroNum][0] = x;
            zeroList[zeroNum][1] = y;
            zeroNum += 1; //空き枠のカウントを増やす
        }
    } //println(zeroNum,listNum);
    let randNum = zeroNum > 0 ? floor(random(zeroNum)) : 0; //空き枠が0のときも安全に0番を参照するため
    //即席ナンバリングでrandNum番 に該当する住所を取り出す
    x = zeroList[randNum][0];
    y = zeroList[randNum][1]; //決定した住所をeyePosに登録
    eyePos[num][2] = x;
    eyePos[num][3] = y; //該当住所と周囲8枠の住所を登録
    for (let dy = -1; dy <= 1; dy++) {
        if (y + dy >= 0 && y + dy <= ynum - 1) {
            for (let dx = -1; dx <= 1; dx++) {
                //枠が配列の範囲内なら+1
                if (x + dx >= 0 && x + dx <= xnum - 1) {
                    frameStatus[x + dx][y + dy] += 1;
                }
            }
        }
    } //住所を座標に変換し、ランダムにズレを生じさせた値をeyePosに格納
    eyePos[num][0] =
        (x + 1) * fsx + random(fsx * 2 - esx) - (fsx * 2 - esx) / 2; //[(x+1) * fsx] + [random(fsx*2-esx) - (fsx*2-esx)/2] = [中央に揃える] + [ランダムなズレ]
    eyePos[num][1] =
        (y + 1) * fsy + random(fsy * 2 - esy) - (fsy * 2 - esy) / 2;
}
// Processingのarc()はパラメトリック角度で描く一方、p5.jsのarc()は幾何学的角度として
// 楕円の縦横比で補正するため、横長楕円では弧が短くなる。逆変換してPDEと同じ弧にする。
function toP5ArcAngle(angle, w, h) {
    let a = atan2(h * sin(angle), w * cos(angle));
    if (a < 0) {
        a += TWO_PI;
    }
    return a;
}
//目を描く関数
function drawEye(num) {
    //母情報の取得
    let lkt = lookingTime[num];
    let clt = closingTime[num];
    let blt = (clt * 10) % 10; //瞬き回数 blinking times
    clt = floor(clt); //closingTime
    let opl = openLate[num];
    let ely = eyelidY[num];
    let frontX = eyePos[num][0];
    let frontY = eyePos[num][1];
    let eyeX = 0; //黒目のx座標 マウスを追従して変化
    let eyeY = 0; //黒目のy座標 マウスを追従して変化
    //目を休めているとき、clt=0まで何もしない
    //そうでないとき、基本動作
    if (clt > 0) {
        clt -= 1;
    } else {
        //瞬きをしている最中か否かで挙動が変わる
        //瞬きをしているとき、マウスを押しているかに関わらず目を閉じる
        //そうでないとき、マウスを押していれば開く、押していなければ閉じる
        if (lkt == 0) {
            //瞬きをしているとき
            if (ely > 60) {
                //瞬き中なら
                ely -= 10;
            } else {
                //瞬きで目を閉じ終わったら
                lkt = floor(random(30, 100)); //lktのリセット
                //目を閉じ続けるかの判断
                clt = floor(random(1, 90));
                if (clt > blt * 10) {
                    //random(90)がclpr*10より大きいなら
                    clt = 0; //閉じ続けない
                    blt += 1; //瞬き回数を増やす
                } else {
                    //でなければ目を閉じ続ける
                    blt = 0; //瞬き回数リセット
                    clt += 50; //閉じ続ける時間を設定
                    ely = 60; //目を閉じる
                    posSet(num, 1);
                }
            }
        } else {
            //マウスが近づいたら目を開く
            let mouseDistance = pow(
                pow(frontX - mouseX, 2) + pow(frontY - mouseY, 2),
                0.5
            );
            if (mouseDistance < eyeReactionDistance) {
                //開眼までの遅延処理
                if (opl != 0) {
                    opl -= 1;
                }
                if (ely < 140) {
                    //目が開ききっていないなら
                    if (opl == 0) {
                        //遅延がないなら
                        ely += 10;
                    }
                } else {
                    //開ききっているなら
                    ely = 140;
                    lkt -= 1; //開けていられる残り時間を減らす
                }
            } else {
                //マウスが押されていないとき
                if (ely > 60) {
                    //閉じきっていないなら
                    ely -= 10; //閉じる
                    isReseted[num] = false;
                } else {
                    //閉じきっているなら
                    ely = 60; //閉じたままにする
                    blt = 0; //瞬き回数リセット
                    if (!isReseted[num]) {
                        posSet(num, 1);
                        isReseted[num] = true;
                    }
                    if (opl == 0) {
                        opl = floor(random(1, 30));
                    }
                }
            }
        }
    } //母情報の更新
    lookingTime[num] = lkt;
    clt += blt / 10;
    closingTime[num] = clt;
    openLate[num] = opl;
    eyelidY[num] = ely; //目のx座標の決定
    eyeX = (mouseX - frontX) * 0.5;
    if (abs(eyeX) > exr) {
        eyeX = (exr * eyeX) / abs(eyeX);
    } //三角関数に
    eyeX = exr * sin(((PI / 2) * eyeX) / exr);
    eyeY = (mouseY - frontY) * 0.05;
    if (abs(eyeY) > eyr) {
        eyeY = (eyr * eyeY) / abs(eyeY);
    } //三角関数に
    eyeY = eyr * sin(((PI / 2) * eyeY) / eyr); //描画
    //目のサイズ可視化
    /*
  fill(200);
  strokeWeight(0);
  rect(frontX-esx/2,frontY-esy/2,esx,esy);
  */
    //白目
    fill(255);
    strokeWeight(0);
    ellipse(frontX, frontY + 0.5 * eyeScale, 9 * eyeScale, 2.5 * eyeScale); //黒目
    fill(0);
    strokeWeight(0.5 * eyeScale);
    ellipse(
        eyeX / 5 + frontX,
        eyeY + frontY + 0.5 * eyeScale,
        3 * eyeScale,
        3 * eyeScale
    );
    //瞼
    let eyelidW = 15 * eyeScale;
    let eyelidH = (ely * eyeScale) / 20;
    //上瞼
    noFill();
    strokeWeight(3.25 * eyeScale);
    arc(
        frontX,
        frontY + 0.5 * eyeScale,
        eyelidW,
        eyelidH,
        toP5ArcAngle(radians(230), eyelidW, eyelidH),
        toP5ArcAngle(radians(310), eyelidW, eyelidH)
    ); //下瞼
    strokeWeight(2.5 * eyeScale);
    arc(
        frontX,
        frontY - 0.5 * eyeScale,
        eyelidW,
        eyelidH,
        toP5ArcAngle(radians(50), eyelidW, eyelidH),
        toP5ArcAngle(radians(130), eyelidW, eyelidH)
    );
}
// キャンバスサイズに応じて枠組みと目の配列を初期化する関数
function initEyes() {
    frameSet();
    eyeNum = floor((frameNum / 4) * eyeNumRate); //目の数を枠の数のeyeNumRate割にする
    //長さがeyeNumの配列を初期化
    // Javaと異なりJSのnew Array()はundefinedになるため、初期値で明示的に埋める
    isReseted = new Array(eyeNum).fill(false);
    lookingTime = new Array(eyeNum).fill(0);
    closingTime = new Array(eyeNum).fill(0);
    openLate = new Array(eyeNum).fill(0);
    eyePos = Array.from(new Array(eyeNum), () => new Array(4).fill(0));
    eyelidY = new Array(eyeNum).fill(0); //lookingTimeを初期化
    for (let num = 0; num < eyeNum; num++) {
        lookingTime[num] = floor(random(30, 150));
        posSet(num, 0);
    }
}
function setup() {
    createCanvas(windowWidth, windowHeight);
    // 高DPI環境で内部解像度が過剰に膨らみ描画が重くなるのを防ぐため1に固定する
    pixelDensity(1);
    initEyes();
}
// ウィンドウリサイズ時にキャンバスと目の配置を再構成する
function windowResized() {
    resizeCanvas(windowWidth, windowHeight);
    initEyes();
}
function draw() {
    background(0);
    for (let i = 0; i < eyeNum; i++) {
        drawEye(i);
    }
}

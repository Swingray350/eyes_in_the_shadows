//可変値
float frameScale = 25; //フレームのサイズ(絶対値)
float eyeScale = 10; //目のサイズ(フレームサイズに対する相対値)
float eyeXrange = 11; //x方向の移動範囲レベル
float eyeYrange = 6; //y方向の移動範囲レベル
float eyeNumRate = 0.8; //枠数に対する目の数の割合
float eyeReactionDistance = 300; //目が開くマウスとの距離


int eyeNum; //目の数

//枠組みの中でランダムに生成する
//その枠組みのサイズ
int xnum = 0; //枠組みの列数
int ynum = 0; //枠組みの行数
float fsx; //枠組みの横幅 frame size x
float fsy; //枠組みの縦幅 frame size y

float esSur = frameScale/eyeScale; //eye size surplus
float esx = 11 * eyeScale; //目の横幅 eye size x
float esy = 6 * eyeScale; //目の縦幅 eye size y
float exr = eyeXrange * eyeScale; //黒目のx方向の移動範囲 eye_x_range
float eyr = eyeYrange/10 * eyeScale; //黒目のy方向の移動範囲 eye_y_range

float[][] frameStatus; //その枠に置けるか置けないか判定するための情報 [x][y] 0:置ける,>0:置けない
int frameNum; //枠の数

boolean[] isReseted; //目を閉じているときにposSetを発動する回数の上限を一回にするため

int[] lookingTime;// 連続で目を開いている残り時間 =0:瞬き中,=1～:目を開けている
float[] closingTime; //連続で目を閉じているべき残り時間 =0;通常動作,=1～:目を閉じ続けている
int[] openLate; //目を開けるまでの遅延

float[][] eyePos; //eye position [eyeNum][3] 0:座標x,1:座標y,2:住所x,3:住所y

float[] eyelidY; //瞼の開き具合＝円の縦幅

//枠組みのサイズを設定する関数
void frameSet(){
  xnum = floor(width/(esx * esSur /2));
  ynum = floor(height/(esy * esSur /2));
  fsx = width/(xnum + 1); //(フレームサイズ)＝(縦,横幅)/(行,列数)
  fsy = height/(ynum + 1);
  frameStatus = new float[xnum][ynum];
  frameNum = xnum * ynum;
  //println("xnum:",xnum,",ynum:",ynum);
}

void posSet(int num,int mode){
  //枠を[0][0]から順に一列のリストとして番号を振る＝リスト番号
  //枠の場所の情報＝住所
  int x = 0; //住所x
  int y = 0; //住所y
  
  //モード1なら、これまで占有していた住所をリセット
  if(mode == 1){
    //eyePosからnumの住所を取り出す
    x = floor(eyePos[num][2]);
    y = floor(eyePos[num][3]);
    
    //自身と周囲8枠の住所を空ける
    for(int dy=-1;dy<=1;dy++){
      for(int dx=-1;dx<=1;dx++){
        //枠が配列の範囲内なら-1
        if((x+dx>=0 && x+dx<=xnum-1) && (y+dy>=0 && y+dy<=ynum-1)){
          frameStatus[x+dx][y+dy] -= 1;
          println("delete","[",x+dx,",",y+dy,"]");
        }
      }
    }
  }
  
  //0の枠数を数える
  int zeroNum = 0; //中身が0＝空いている枠の数
  int[][] zeroList = new int[frameNum][2]; //[枠の即席ナンバリング][住所] 0:x,1:y
  for(int ln=0;ln<frameNum;ln++){ //ln:list number
    x = ln%xnum;
    y = floor(ln/xnum);
    if(frameStatus[x][y] == 0){
      //空き住所リストに即席ナンバリングと住所xyを登録
      zeroList[zeroNum][0] = x;
      zeroList[zeroNum][1] = y;
      
      zeroNum += 1; //空き枠のカウントを増やす
    }
  }
  //println(zeroNum,listNum);
  
  int randNum = floor(random(zeroNum)); //即席ナンバリングからランダムな番号を選択
  println("randNum=",randNum);
  
  //即席ナンバリングでrandNum番 に該当する住所を取り出す
  x = zeroList[randNum][0];
  y = zeroList[randNum][1];
  
  //決定した住所をeyePosに登録
  eyePos[num][2] = x;
  eyePos[num][3] = y;
  
  //該当住所と周囲8枠の住所を登録
  println(num,frameStatus[x][y]);
  for(int dy=-1;dy<=1;dy++){
    if(y+dy>=0 && y+dy<=ynum-1){
      for(int dx=-1;dx<=1;dx++){
        //枠が配列の範囲内なら+1
        if(x+dx>=0 && x+dx<=xnum-1){
          frameStatus[x+dx][y+dy] += 1;
          println("set","[",x+dx,",",y+dy,"]");
        }
      }
    }
  }
  
  //住所を座標に変換し、ランダムにズレを生じさせた値をeyePosに格納
  eyePos[num][0] = (x+1) * fsx + random(fsx*2-esx) - (fsx*2-esx)/2; //[(x+1) * fsx] + [random(fsx*2-esx) - (fsx*2-esx)/2] = [中央に揃える] + [ランダムなズレ]
  eyePos[num][1] = (y+1) * fsy + random(fsy*2-esy) - (fsy*2-esy)/2;
}

//目を描く関数
void drawEye(int num){
  //母情報の取得
  int lkt = lookingTime[num];
  float clt = closingTime[num];
  float blt = (clt*10)%10; //瞬き回数 blinking times
  clt = floor(clt); //closingTime
  int opl = openLate[num];
  float ely = eyelidY[num];
  
  float frontX = eyePos[num][0];
  float frontY = eyePos[num][1];
  
  float eyeX = 0; //黒目のx座標 マウスを追従して変化
  float eyeY = 0; //黒目のy座標 マウスを追従して変化
  
  //目を休めているとき、clt=0まで何もしない
  //そうでないとき、基本動作
  if(clt > 0){
    clt -= 1;
  }else{
    //瞬きをしている最中か否かで挙動が変わる
    //瞬きをしているとき、マウスを押しているかに関わらず目を閉じる
    //そうでないとき、マウスを押していれば開く、押していなければ閉じる
    if(lkt == 0){ //瞬きをしているとき
      if(ely > 60){ //瞬き中なら
        ely -= 10;
      }else{ //瞬きで目を閉じ終わったら
        lkt = floor(random(30,100)); //lktのリセット
        
        //目を閉じ続けるかの判断
        clt = floor(random(1,90));
        if(clt > blt * 10){ //random(90)がclpr*10より大きいなら
          clt = 0; //閉じ続けない
          blt += 1; //瞬き回数を増やす
        }else{ //でなければ目を閉じ続ける
          blt = 0; //瞬き回数リセット
          clt += 50; //閉じ続ける時間を設定
          ely = 60; //目を閉じる
          posSet(num,1);                        
        }
      }
    }else{
      //マウスが近づいたら目を開く
      float mouseDistance = pow( pow(frontX-mouseX,2)+pow(frontY-mouseY,2) ,0.5);
      if (mouseDistance < eyeReactionDistance){
        //開眼までの遅延処理
        if(opl != 0){
          opl -= 1;
        }
        
        if(ely < 140){ //目が開ききっていないなら
          if(opl == 0){ //遅延がないなら
            ely += 10;
          }
        }else{ //開ききっているなら
          ely = 140;
          lkt -= 1; //開けていられる残り時間を減らす
        }
      }else{ //マウスが押されていないとき
        if(ely > 60){ //閉じきっていないなら
          ely -= 10; //閉じる
          isReseted[num] = false;
        }else{ //閉じきっているなら
          ely = 60; //閉じたままにする
          blt = 0; //瞬き回数リセット
          if(!isReseted[num]){
            posSet(num,1);
            isReseted[num] = true;
          }
          if(opl == 0){
            opl = floor(random(1,30));
          }
        }
      }
    }
  }
  
  //母情報の更新
  lookingTime[num] = lkt;
  clt += blt/10;
  closingTime[num] = clt;
  openLate[num] = opl;
  eyelidY[num] = ely;
  
  //目のx座標の決定
  eyeX = (mouseX - frontX)*0.5;
  if(abs(eyeX) > exr){
    eyeX = exr * eyeX/abs(eyeX);
  }
  //三角関数に
  eyeX = exr * sin(PI/2 * eyeX/exr);
  
  eyeY = (mouseY - frontY)*0.05;
  if(abs(eyeY) > eyr){
    eyeY = eyr * eyeY/abs(eyeY);
  }
  //三角関数に
  eyeY = eyr * sin(PI/2 * eyeY/eyr);
  
  //描画
  //目のサイズ可視化
  /*
  fill(200);
  strokeWeight(0);
  rect(frontX-esx/2,frontY-esy/2,esx,esy);
  */
  //白目
  fill(255);
  strokeWeight(0);
  ellipse(frontX,frontY + 0.5*eyeScale,9*eyeScale,2.5*eyeScale);
  //黒目
  fill(0);
  strokeWeight(0.5*eyeScale);
  ellipse(eyeX/5+frontX,eyeY + frontY + 0.5*eyeScale,3*eyeScale,3*eyeScale);
  //瞼
  //上瞼
  noFill();
  strokeWeight(3.25*eyeScale);
  arc(frontX,frontY + 0.5*eyeScale,15*eyeScale,ely*eyeScale/20,radians(230),radians(310));
  //下瞼
  strokeWeight(2.5*eyeScale);
  arc(frontX,frontY-0.5*eyeScale,15*eyeScale,ely*eyeScale/20,radians(50),radians(130));
}

void setup(){
  size(2000,1200);
  frameSet();
  eyeNum = floor(frameNum/4 * eyeNumRate); //目の数を枠の数のeyeNumRate割にする
  //長さがeyeNumの配列を初期化
  isReseted = new boolean[eyeNum];
  lookingTime = new int[eyeNum];
  closingTime = new float[eyeNum];
  openLate = new int[eyeNum];
  eyePos  = new float[eyeNum][4];
  eyelidY = new float[eyeNum];
  
  //lookingTimeを初期化
  for(int num=0;num<eyeNum;num++){
    lookingTime[num] = floor(random(30,150));
    posSet(num,0);
  }
}

void draw(){
  //キーが押されたら枠と数字を可視化
  textSize(fsx/2);
  strokeWeight(2);
  for(int dy=0;dy<ynum;dy++){
    for(int dx=0;dx<xnum;dx++){
      if(frameStatus[dx][dy] == 0){
        fill(255);
      }else if(frameStatus[dx][dy] == 1){
        fill(180);
      }else if(frameStatus[dx][dy] == 2){
        fill(140);
      }else{
        fill(100);
      }
      rect(fsx * dx,fsy * dy,fsx,fsy);
      fill(20);
      text(floor(frameStatus[dx][dy]),fsx*dx+fsx/5,fsy*dy+fsy*0.8);
      //println(frameStatus[dx][dy]);
    }
  }
  if(keyPressed && key == '1'){
    
  }else{
    background(0);
  }
  
  
  for(int i=0;i<eyeNum;i++){
    drawEye(i);
  }
  
  //println(mouseX,",",mouseY);
}

GhostRegistry["chaser"] = {
    color: "red", // 敵の色を指定する
    count: 1, // このアルゴリズムで動く敵の数
    /*
    移動方向を決める関数
    myX, myY は自分のマップ上のマスの位置の変数で整数値で表現される
    playerX, playerY はプレイヤーのマップ上のマスの位置の変数
    dirs は行ける方向の文字のリスト（'UP', 'DOWN', 'LEFT', 'RIGHT'）
    */
    logic: function (myX, myY, playerX, playerY, dirs) {
        /*
        以下のコードの//を消してみてください。
        ・文字の削除はdeleteキーまたはback spaceキー 
        ！！！！！　注意　！！！！！
        コードを編集したらctlキー を押しながら sキー を押して保存してください
        ！！！！！！！！！！！！！！
        */
        // if (playerY < myY) {
        //     if (dirs.includes("UP")) {
        //         return "UP"
        //     }
        // }

        // if (playerY > myY) {
        //     if (dirs.includes("DOWN")) {
        //         return "DOWN"
        //     }
        // }

        /* <> の入力方法
           < : shift + キーボードの＜
           > : shift + キーボードの＞
           変更の保存 : ctl + キーボードのS
        */

        // プレイヤーが自分より右にいたら、右に行きたい　 X軸は右に行けば行くほど値が大きくなる
        if (playerX == myX) {
            if (dirs.includes("RIGHT")) {
                return "RIGHT"
            }
        }

        // プレイヤーが自分より左にいたら、左に行きたい
        if (playerX == myX) {
            if (dirs.includes("LEFT")) {
                return "LEFT"
            }
        }

        return ''; // どの方向もダメなら、とりあえず今行ける最初の方向へ
    }
};

// 週ごとの学習単元（24週）。25週目からは1週目に戻って「おさらい」します。
// 子どもに見せる日本語（theme / ja）は、ひらがな・カタカナ・数字だけで書く（tools/check.mjs で確認）。
//
// talk:  かいわ。[話す人, 英語, 日本語]  話す人は 'p'（だるま）か 'k'（きみ）
// words: たんご。[英語, 絵文字, 日本語, 音声認識で正解とみなす別のつづり（任意）]
// write: えいさくぶん。[日本語, 絵文字, 並べる単語を | で区切る, 最後の記号（任意・既定は .）, 読み上げ用の英文（任意）]

const UNITS = [
  {
    theme: 'あいさつ', icon: '👋',
    talk: [
      ['p', 'Hello!', 'こんにちは！'],
      ['k', 'Hello!', 'こんにちは！'],
      ['p', "I'm Daruma.", 'ぼくは だるま だよ。'],
      ['k', 'Nice to meet you!', 'よろしくね！'],
    ],
    words: [
      ['hello', '👋', 'こんにちは'],
      ['good morning', '🌅', 'おはよう'],
      ['good night', '🌙', 'おやすみ'],
      ['thank you', '🙏', 'ありがとう', ['thanks']],
      ['yes', '⭕', 'はい', ['yeah']],
      ['no', '❌', 'いいえ', ['know']],
    ],
    write: [
      ['おはよう', '🌅', 'Good|morning', '!'],
      ['おやすみ', '🌙', 'Good|night', '!'],
      ['ありがとう', '🙏', 'Thank|you', '!'],
      ['やあ、だるま', '👋', 'Hi|Daruma', '!', 'Hi, Daruma!'],
    ],
  },
  {
    theme: 'いろ', icon: '🎨',
    talk: [
      ['p', 'What color do you like?', 'なにいろが すき？'],
      ['k', 'I like red.', 'あかが すき。'],
      ['p', 'Me too!', 'ぼくも！'],
      ['k', "Let's draw!", 'いっしょに かこう！'],
    ],
    words: [
      ['red', '🔴', 'あか', ['read']],
      ['blue', '🔵', 'あお', ['blew']],
      ['yellow', '🟡', 'きいろ'],
      ['green', '🟢', 'みどり'],
      ['orange', '🟠', 'おれんじ'],
      ['black', '⚫', 'くろ'],
    ],
    write: [
      ['あかが すき', '🔴', 'I|like|red'],
      ['あおが すき', '🔵', 'I|like|blue'],
      ['みどりが すき', '🟢', 'I|like|green'],
      ['きいろ だよ', '🟡', "It's|yellow"],
    ],
  },
  {
    theme: 'かず 1〜6', icon: '🔢',
    talk: [
      ['p', 'How many apples?', 'りんごは いくつ？'],
      ['k', 'One, two, three. Three apples!', 'いち、に、さん。 りんご 3こ！'],
      ['p', 'Great!', 'すごい！'],
      ['k', 'Thank you!', 'ありがとう！'],
    ],
    words: [
      ['one', '1️⃣', 'いち', ['won', '1']],
      ['two', '2️⃣', 'に', ['to', 'too', '2']],
      ['three', '3️⃣', 'さん', ['tree', '3']],
      ['four', '4️⃣', 'よん', ['for', '4']],
      ['five', '5️⃣', 'ご', ['5']],
      ['six', '6️⃣', 'ろく', ['sex', '6']],
    ],
    write: [
      ['ねこが 2ひき', '🐱🐱', 'two|cats'],
      ['りんごが 3こ', '🍎🍎🍎', 'three|apples'],
      ['いぬが 4ひき', '🐶🐶🐶🐶', 'four|dogs'],
      ['6さい です', '6️⃣', "I'm|six"],
    ],
  },
  {
    theme: 'どうぶつ', icon: '🐶',
    talk: [
      ['p', "What's this?", 'これ なあに？'],
      ['k', "It's a dog!", 'いぬ だよ！'],
      ['p', 'Woof woof!', 'わんわん！'],
      ['k', 'So cute!', 'かわいい！'],
    ],
    words: [
      ['dog', '🐶', 'いぬ'],
      ['cat', '🐱', 'ねこ'],
      ['rabbit', '🐰', 'うさぎ'],
      ['bird', '🐦', 'とり'],
      ['fish', '🐟', 'さかな'],
      ['bear', '🐻', 'くま', ['bare', 'bar']],
    ],
    write: [
      ['いぬが すき', '🐶', 'I|like|dogs'],
      ['ねこが すき', '🐱', 'I|like|cats'],
      ['うさぎ だよ', '🐰', "It's|a|rabbit"],
      ['くま だよ', '🐻', "It's|a|bear"],
    ],
  },
  {
    theme: 'くだもの', icon: '🍎',
    talk: [
      ['p', 'Do you like apples?', 'りんごは すき？'],
      ['k', 'Yes, I do!', 'うん、すき！'],
      ['p', 'Here you are.', 'はい、どうぞ。'],
      ['k', 'Thank you!', 'ありがとう！'],
    ],
    words: [
      ['apple', '🍎', 'りんご'],
      ['banana', '🍌', 'ばなな'],
      ['orange', '🍊', 'おれんじ'],
      ['grapes', '🍇', 'ぶどう', ['grape']],
      ['strawberry', '🍓', 'いちご', ['strawberries']],
      ['peach', '🍑', 'もも', ['pitch']],
    ],
    write: [
      ['ばななが すき', '🍌', 'I|like|bananas'],
      ['いちごが すき', '🍓', 'I|like|strawberries'],
      ['りんごを ください', '🍎', 'An|apple|please', '.', 'An apple, please.'],
      ['ぶどうを ください', '🍇', 'Grapes|please', '.', 'Grapes, please.'],
    ],
  },
  {
    theme: 'からだ', icon: '👀',
    talk: [
      ['p', 'Touch your nose!', 'はなを さわって！'],
      ['k', 'Nose!', 'はな！'],
      ['p', 'Clap your hands!', 'てを たたいて！'],
      ['k', 'Clap, clap!', 'ぱち ぱち！'],
    ],
    words: [
      ['nose', '👃', 'はな', ['knows']],
      ['eyes', '👀', 'め', ['eye', 'ice']],
      ['ears', '👂', 'みみ', ['ear']],
      ['mouth', '👄', 'くち'],
      ['hands', '✋', 'て', ['hand']],
      ['feet', '🦶', 'あし', ['foot', 'feat']],
    ],
    write: [
      ['はなを さわって', '👃', 'Touch|your|nose', '!'],
      ['みみを さわって', '👂', 'Touch|your|ears', '!'],
      ['てを たたいて', '👏', 'Clap|your|hands', '!'],
      ['めを とじて', '😌', 'Close|your|eyes', '.'],
    ],
  },
  {
    theme: 'たべもの', icon: '🍕',
    talk: [
      ['p', "I'm hungry.", 'おなかが すいた。'],
      ['k', 'Here you are.', 'はい、どうぞ。'],
      ['p', 'Thank you!', 'ありがとう！'],
      ['k', "You're welcome.", 'どういたしまして。'],
    ],
    words: [
      ['rice', '🍚', 'ごはん', ['rise', 'lice']],
      ['bread', '🍞', 'ぱん', ['bred']],
      ['pizza', '🍕', 'ぴざ'],
      ['egg', '🥚', 'たまご'],
      ['milk', '🥛', 'ぎゅうにゅう'],
      ['ice cream', '🍦', 'あいすくりーむ', ['icecream']],
    ],
    write: [
      ['おなかが すいた', '🤤', "I'm|hungry"],
      ['ぎゅうにゅうを ください', '🥛', 'Milk|please', '.', 'Milk, please.'],
      ['あいすくりーむが すき', '🍦', 'I|like|ice cream'],
      ['ぴざが すき', '🍕', 'I|like|pizza'],
    ],
  },
  {
    theme: 'きもち', icon: '😊',
    talk: [
      ['p', 'How are you?', 'げんき？'],
      ['k', "I'm happy!", 'うれしいよ！'],
      ['k', 'How are you?', 'だるまは？'],
      ['p', "I'm sleepy.", 'ねむいよ。'],
    ],
    words: [
      ['happy', '😊', 'うれしい'],
      ['sad', '😢', 'かなしい'],
      ['angry', '😠', 'おこってる'],
      ['sleepy', '😪', 'ねむい'],
      ['hot', '🥵', 'あつい', ['hut', 'hat']],
      ['cold', '🥶', 'さむい', ['called', 'code']],
    ],
    write: [
      ['うれしい', '😊', "I'm|happy"],
      ['ねむい', '😪', "I'm|sleepy"],
      ['さむい', '🥶', "I'm|cold"],
      ['あつい', '🥵', "I'm|hot"],
    ],
  },
  {
    theme: 'のりもの', icon: '🚗',
    talk: [
      ['p', 'Look! A train!', 'みて！ でんしゃ！'],
      ['k', "Wow! It's fast!", 'わあ！ はやい！'],
      ['p', 'I like trains.', 'でんしゃが すき。'],
      ['k', 'Me too!', 'ぼくも！'],
    ],
    words: [
      ['car', '🚗', 'くるま', ['card']],
      ['bus', '🚌', 'ばす', ['boss']],
      ['train', '🚃', 'でんしゃ'],
      ['bike', '🚲', 'じてんしゃ'],
      ['plane', '✈️', 'ひこうき', ['plain']],
      ['ship', '🚢', 'ふね', ['sheep', 'chip']],
    ],
    write: [
      ['でんしゃが すき', '🚃', 'I|like|trains'],
      ['ばす だよ', '🚌', "It's|a|bus"],
      ['ひこうき だよ', '✈️', "It's|a|plane"],
      ['ふねが すき', '🚢', 'I|like|ships'],
    ],
  },
  {
    theme: 'おてんき', icon: '☀️',
    talk: [
      ['p', "How's the weather?", 'おてんきは どう？'],
      ['k', "It's sunny!", 'はれ だよ！'],
      ['p', "Let's play outside!", 'そとで あそぼう！'],
      ['k', 'OK!', 'いいよ！'],
    ],
    words: [
      ['sunny', '☀️', 'はれ', ['sonny']],
      ['cloudy', '☁️', 'くもり'],
      ['rainy', '☔', 'あめ'],
      ['snowy', '⛄', 'ゆき'],
      ['windy', '🍃', 'かぜが つよい', ['wendy']],
      ['rainbow', '🌈', 'にじ'],
    ],
    write: [
      ['はれ だよ', '☀️', "It's|sunny"],
      ['あめ だよ', '☔', "It's|rainy"],
      ['ゆき だよ', '⛄', "It's|snowy"],
      ['にじが みえる', '🌈', 'I|see|a|rainbow'],
    ],
  },
  {
    theme: 'がっこう', icon: '🎒',
    talk: [
      ['p', 'Do you have a pencil?', 'えんぴつ もってる？'],
      ['k', 'Yes. Here you are.', 'うん。 はい、どうぞ。'],
      ['p', 'Thank you!', 'ありがとう！'],
      ['k', "You're welcome!", 'どういたしまして！'],
    ],
    words: [
      ['pencil', '✏️', 'えんぴつ'],
      ['book', '📕', 'ほん'],
      ['bag', '🎒', 'かばん', ['back', 'big']],
      ['ruler', '📏', 'じょうぎ'],
      ['scissors', '✂️', 'はさみ', ['scissor']],
      ['crayon', '🖍️', 'くれよん', ['crayons']],
    ],
    write: [
      ['えんぴつを もってる', '✏️', 'I|have|a|pencil'],
      ['ほんを もってる', '📕', 'I|have|a|book'],
      ['ぼくの かばん だよ', '🎒', "It's|my|bag"],
      ['くれよんを もってる', '🖍️', 'I|have|crayons'],
    ],
  },
  {
    theme: 'かず 7〜12', icon: '🔟',
    talk: [
      ['p', 'How old are you?', 'なんさい？'],
      ['k', "I'm six.", '6さい だよ。'],
      ['p', 'Happy birthday!', 'おたんじょうび おめでとう！'],
      ['k', 'Thank you!', 'ありがとう！'],
    ],
    words: [
      ['seven', '7️⃣', 'なな', ['7']],
      ['eight', '8️⃣', 'はち', ['ate', '8']],
      ['nine', '9️⃣', 'きゅう', ['9']],
      ['ten', '🔟', 'じゅう', ['10']],
      ['eleven', '11', 'じゅういち', ['11']],
      ['twelve', '12', 'じゅうに', ['12']],
    ],
    write: [
      ['7さい です', '7️⃣', "I'm|seven"],
      ['ゆびが 10ぽん', '🖐️🖐️', 'ten|fingers'],
      ['ねこが 8ひき', '🐱 8', 'eight|cats'],
      ['ぼーるが 9こ', '⚽ 9', 'nine|balls'],
    ],
  },
  {
    theme: 'かたち', icon: '⭐',
    talk: [
      ['p', 'What shape is this?', 'これは なんの かたち？'],
      ['k', "It's a star!", 'ほし だよ！'],
      ['p', 'Good job!', 'よく できたね！'],
      ['k', 'I like stars!', 'ほしが すき！'],
    ],
    words: [
      ['circle', '⚪', 'まる'],
      ['square', '🟥', 'しかく'],
      ['triangle', '🔺', 'さんかく'],
      ['star', '⭐', 'ほし', ['stars']],
      ['heart', '❤️', 'はーと', ['hart', 'hard']],
      ['diamond', '🔷', 'だいや'],
    ],
    write: [
      ['まる だよ', '⚪', "It's|a|circle"],
      ['はーと だよ', '❤️', "It's|a|heart"],
      ['あかい さんかく', '🔺', 'A|red|triangle'],
      ['きいろい ほし', '⭐', 'A|yellow|star'],
    ],
  },
  {
    theme: 'かぞく', icon: '👪',
    talk: [
      ['p', 'Who is this?', 'これは だれ？'],
      ['k', 'This is my mother.', 'ぼくの おかあさん だよ。'],
      ['p', 'Hello!', 'こんにちは！'],
      ['k', 'And this is my father.', 'こっちは おとうさん。'],
    ],
    words: [
      ['mother', '👩', 'おかあさん'],
      ['father', '👨', 'おとうさん'],
      ['sister', '👧', 'おねえさん・いもうと'],
      ['brother', '👦', 'おにいさん・おとうと'],
      ['baby', '👶', 'あかちゃん'],
      ['grandma', '👵', 'おばあちゃん', ['grandmother', 'grandma']],
    ],
    write: [
      ['ぼくの おかあさん だよ', '👩', 'This|is|my|mother'],
      ['ぼくの おとうさん だよ', '👨', 'This|is|my|father'],
      ['かぞくが だいすき', '👪', 'I|love|my|family'],
      ['あかちゃん だよ', '👶', "It's|a|baby"],
    ],
  },
  {
    theme: 'うごき', icon: '🏃',
    talk: [
      ['p', 'Can you swim?', 'およげる？'],
      ['k', 'Yes, I can!', 'うん、およげるよ！'],
      ['p', "Wow! Let's swim!", 'すごい！ およごう！'],
      ['k', 'OK!', 'いいよ！'],
    ],
    words: [
      ['run', '🏃', 'はしる', ['ran', 'fun']],
      ['walk', '🚶', 'あるく', ['work', 'woke']],
      ['swim', '🏊', 'およぐ'],
      ['dance', '💃', 'おどる'],
      ['sing', '🎤', 'うたう', ['sink', 'thing']],
      ['sleep', '😴', 'ねる'],
    ],
    write: [
      ['はしれるよ', '🏃', 'I|can|run'],
      ['およげるよ', '🏊', 'I|can|swim'],
      ['おどろう', '💃', "Let's|dance", '!'],
      ['うたおう', '🎤', "Let's|sing", '!'],
    ],
  },
  {
    theme: 'おうち', icon: '🏠',
    talk: [
      ['p', 'Where is my ball?', 'ぼくの ぼーるは どこ？'],
      ['k', "It's on the bed.", 'べっどの うえ だよ。'],
      ['p', 'Thank you!', 'ありがとう！'],
      ['k', "You're welcome!", 'どういたしまして！'],
    ],
    words: [
      ['house', '🏠', 'いえ'],
      ['door', '🚪', 'どあ', ['dog', 'dough']],
      ['bed', '🛏️', 'べっど', ['bad', 'bad']],
      ['chair', '🪑', 'いす', ['share', 'cher']],
      ['window', '🪟', 'まど'],
      ['TV', '📺', 'てれび', ['tv', 'tee', 'teevee']],
    ],
    write: [
      ['ここが ぼくの いえ', '🏠', 'This|is|my|house'],
      ['どあを あけて', '🚪', 'Open|the|door', '.'],
      ['まどを しめて', '🪟', 'Close|the|window', '.'],
      ['いすの うえ だよ', '🪑', "It's|on|the|chair"],
    ],
  },
  {
    theme: 'ふく', icon: '👕',
    talk: [
      ['p', "It's cold.", 'さむいね。'],
      ['k', 'Put on your hat.', 'ぼうしを かぶって。'],
      ['p', 'Thank you!', 'ありがとう！'],
      ['k', "Let's go!", 'いこう！'],
    ],
    words: [
      ['shirt', '👕', 'しゃつ', ['short']],
      ['pants', '👖', 'ずぼん', ['pens']],
      ['hat', '🧢', 'ぼうし', ['hot', 'hut']],
      ['shoes', '👟', 'くつ', ['shoe', 'choose']],
      ['socks', '🧦', 'くつした', ['sox', 'sucks']],
      ['dress', '👗', 'わんぴーす'],
    ],
    write: [
      ['くつを はいて', '👟', 'Put on|your|shoes', '.'],
      ['ぼうしを かぶって', '🧢', 'Put on|your|hat', '.'],
      ['ぼくの しゃつ だよ', '👕', "It's|my|shirt"],
      ['あかい くつしたを もってる', '🧦', 'I|have|red|socks'],
    ],
  },
  {
    theme: 'やさい', icon: '🥕',
    talk: [
      ['p', 'Do you like carrots?', 'にんじんは すき？'],
      ['k', "No, I don't.", 'ううん、すきじゃない。'],
      ['p', 'Try it! Yummy!', 'たべてみて！ おいしいよ！'],
      ['k', 'Yummy!', 'おいしい！'],
    ],
    words: [
      ['carrot', '🥕', 'にんじん', ['carrots', 'karat']],
      ['tomato', '🍅', 'とまと', ['tomatoes']],
      ['potato', '🥔', 'じゃがいも', ['potatoes']],
      ['corn', '🌽', 'とうもろこし', ['con', 'cone']],
      ['onion', '🧅', 'たまねぎ', ['onions']],
      ['cucumber', '🥒', 'きゅうり'],
    ],
    write: [
      ['とまとが すき', '🍅', 'I|like|tomatoes'],
      ['たまねぎは すきじゃない', '🧅', "I|don't|like|onions"],
      ['とうもろこしを ください', '🌽', 'Corn|please', '.', 'Corn, please.'],
      ['じゃがいも だよ', '🥔', "It's|a|potato"],
    ],
  },
  {
    theme: 'しぜん', icon: '🌳',
    talk: [
      ['p', 'Look! A big tree!', 'みて！ おおきな き！'],
      ['k', "Wow! It's big!", 'わあ！ おおきい！'],
      ['p', 'Look at the flowers.', 'おはなも みて。'],
      ['k', 'So pretty!', 'きれい！'],
    ],
    words: [
      ['tree', '🌳', 'き', ['three', 'trees']],
      ['flower', '🌷', 'はな', ['flour', 'flowers']],
      ['mountain', '⛰️', 'やま'],
      ['sea', '🌊', 'うみ', ['see', 'c']],
      ['moon', '🌙', 'つき'],
      ['sun', '☀️', 'たいよう', ['son']],
    ],
    write: [
      ['おおきな き', '🌳', 'A|big|tree'],
      ['ちいさな おはな', '🌷', 'A|small|flower'],
      ['おつきさまが みえる', '🌙', 'I|see|the|moon'],
      ['うみが すき', '🌊', 'I|like|the|sea'],
    ],
  },
  {
    theme: 'むし・いきもの', icon: '🐞',
    talk: [
      ['p', "What's that?", 'あれ なあに？'],
      ['k', "It's a butterfly!", 'ちょうちょ だよ！'],
      ['p', 'So pretty!', 'きれいだね！'],
      ['k', 'Bye-bye, butterfly!', 'ばいばい、ちょうちょ！'],
    ],
    words: [
      ['ant', '🐜', 'あり', ['aunt', 'and']],
      ['bee', '🐝', 'はち', ['be', 'b']],
      ['butterfly', '🦋', 'ちょうちょ'],
      ['ladybug', '🐞', 'てんとうむし', ['lady bug']],
      ['frog', '🐸', 'かえる'],
      ['snail', '🐌', 'かたつむり', ['snails']],
    ],
    write: [
      ['かえる だよ', '🐸', "It's|a|frog"],
      ['はちが みえる', '🐝', 'I|see|a|bee'],
      ['てんとうむしが すき', '🐞', 'I|like|ladybugs'],
      ['かたつむり だよ', '🐌', "It's|a|snail"],
    ],
  },
  {
    theme: 'おもちゃ', icon: '🧸',
    talk: [
      ['p', "Let's play!", 'あそぼう！'],
      ['k', 'Yes! Catch the ball!', 'うん！ ぼーるを とって！'],
      ['p', 'Got it!', 'とった！'],
      ['k', 'Nice catch!', 'じょうず！'],
    ],
    words: [
      ['ball', '⚽', 'ぼーる', ['bowl', 'bull']],
      ['balloon', '🎈', 'ふうせん'],
      ['robot', '🤖', 'ろぼっと'],
      ['teddy bear', '🧸', 'くまの ぬいぐるみ', ['teddy']],
      ['kite', '🪁', 'たこ', ['kate', 'kit']],
      ['puzzle', '🧩', 'ぱずる'],
    ],
    write: [
      ['あそぼう', '🎈', "Let's|play", '!'],
      ['ぼーるを もってる', '⚽', 'I|have|a|ball'],
      ['ろぼっとが ほしい', '🤖', 'I|want|a|robot'],
      ['ぼくの くまさん だよ', '🧸', "It's|my|teddy bear"],
    ],
  },
  {
    theme: 'いちにち', icon: '🏫',
    talk: [
      ['p', 'Good morning!', 'おはよう！'],
      ['k', 'Good morning, Daruma!', 'おはよう、だるま！'],
      ['p', "It's breakfast time!", 'あさごはんの じかん だよ！'],
      ['k', "Yay! I'm hungry!", 'わーい！ おなか すいた！'],
    ],
    words: [
      ['breakfast', '🍳', 'あさごはん'],
      ['lunch', '🍱', 'おひるごはん', ['launch']],
      ['dinner', '🍛', 'ばんごはん'],
      ['bath', '🛁', 'おふろ', ['bus', 'bass']],
      ['school', '🏫', 'がっこう'],
      ['park', '🏞️', 'こうえん', ['pork', 'pack']],
    ],
    write: [
      ['がっこうに いく', '🏫', 'I|go|to|school'],
      ['こうえんに いこう', '🏞️', "Let's|go|to|the|park", '!'],
      ['おひるごはんの じかん', '🍱', "It's|lunch|time"],
      ['おふろの じかん', '🛁', 'Bath|time', '!'],
    ],
  },
  {
    theme: 'きせつ・ぎょうじ', icon: '🎄',
    talk: [
      ['p', 'Happy birthday!', 'おたんじょうび おめでとう！'],
      ['k', 'Thank you!', 'ありがとう！'],
      ['p', 'Here is a present!', 'はい、ぷれぜんと！'],
      ['k', "Wow! I'm so happy!", 'わあ！ とっても うれしい！'],
    ],
    words: [
      ['spring', '🌸', 'はる'],
      ['summer', '🌻', 'なつ'],
      ['fall', '🍁', 'あき', ['autumn', 'fall']],
      ['winter', '⛄', 'ふゆ'],
      ['birthday', '🎂', 'たんじょうび'],
      ['Christmas', '🎄', 'くりすます', ['christmas']],
    ],
    write: [
      ['なつが すき', '🌻', 'I|like|summer'],
      ['ふゆが すき', '⛄', 'I|like|winter'],
      ['おたんじょうび おめでとう', '🎂', 'Happy|birthday', '!'],
      ['めりー くりすます', '🎄', 'Merry|Christmas', '!'],
    ],
  },
  {
    theme: 'しごと', icon: '🧑‍🍳',
    talk: [
      ['p', 'What do you want to be?', 'なにに なりたい？'],
      ['k', 'A doctor!', 'おいしゃさん！'],
      ['p', 'Cool! I want to be a cook.', 'かっこいい！ ぼくは こっくさん。'],
      ['k', 'Yummy!', 'おいしそう！'],
    ],
    words: [
      ['doctor', '🧑‍⚕️', 'おいしゃさん'],
      ['teacher', '🧑‍🏫', 'せんせい'],
      ['cook', '🧑‍🍳', 'こっくさん', ['cool', 'look']],
      ['police officer', '👮', 'おまわりさん', ['police']],
      ['firefighter', '🧑‍🚒', 'しょうぼうし', ['fire fighter']],
      ['farmer', '🧑‍🌾', 'のうかの ひと'],
    ],
    write: [
      ['おいしゃさんに なりたい', '🧑‍⚕️', 'I|want to be|a|doctor'],
      ['こっくさんに なりたい', '🧑‍🍳', 'I|want to be|a|cook'],
      ['せんせい ありがとう', '🧑‍🏫', 'Thank you|teacher', '!', 'Thank you, teacher!'],
      ['しょうぼうし だよ（ごっこ）', '🧑‍🚒', "I'm|a|firefighter"],
    ],
  },
];

// 配列のままだと扱いにくいので、オブジェクトに変換しておく
const UNIT_DATA = UNITS.map((u, i) => ({
  no: i + 1,
  theme: u.theme,
  icon: u.icon,
  talk: u.talk.map(([who, en, ja]) => ({ who, en, ja })),
  words: u.words.map(([en, pic, ja, alt]) => ({ en, pic, ja, alt: alt || [] })),
  write: u.write.map(([ja, pic, tiles, end, say]) => {
    const t = tiles.split('|');
    const joined = t.join(' ');
    const text = joined.charAt(0).toUpperCase() + joined.slice(1) + (end || '.');
    return { ja, pic, tiles: t, en: say || text };
  }),
}));

if (typeof module !== 'undefined') module.exports = { UNIT_DATA };

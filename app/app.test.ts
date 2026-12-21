namespace $ {

	const anime = [ 'кавай', 'вайфу', 'отаку', 'аниме', 'манга', 'цундере', 'яндере', 'сёнэн', 'чиби', 'тян', 'кун', 'моэ' ]

	const slang = [
		'кринж', 'рофл', 'вайб', 'имба', 'хайп', 'чилл', 'жиза', 'краш', 'флекс', 'скуф',
		'абоба', 'бро', 'ауф', 'пикми', 'бугурт', 'падик', 'тусня', 'прикол', 'токсить', 'кек',
		'лол', 'хай', 'чел', 'изи', 'нуб', 'бан', 'лайк', 'зашквар', 'агрить', 'бомбить',
	]

	function make( $: $ ) {
		$bog_filword_words_mock( $, {
			'Жаргон анимешников/ru': anime,
			'Молодёжные выражения/ru': slang,
		} )
		return $$.$bog_filword_app.make({ $ })
	}

	$mol_test({

		'grid has size × size letters and every listed word'( $ ) {

			const app = make( $ )
			app.size_option( '8' )

			$mol_assert_equal( app.rows().length, 8 )
			$mol_assert_equal( app.cells( 0 ).length, 8 )

			const letters = app.rows().flatMap( ( _, row )=> app.cells( row ).map( ( _, col )=> app.letter([ row, col ]) ) )
			$mol_assert_equal( letters.filter( Boolean ).length, 64 )
			$mol_assert_equal( app.word_list().length, app.words().length )
			$mol_assert_equal( app.words().join( '' ).length, 64 )

		},

		'anime topic uses only anime words'( $ ) {

			const app = make( $ )
			app.topic( 'anime' )
			app.size_option( '6' )

			const allowed = new Set( anime.map( word => word.toUpperCase() ) )
			$mol_assert_ok( app.words().every( word => allowed.has( word ) ) )

		},

		'shuffle builds another field'( $ ) {

			const app = make( $ )
			const before = app.field()

			app.shuffle()

			$mol_assert_unique( app.field(), before )

		},

		'answers paint cells'( $ ) {

			const app = make( $ )

			$mol_assert_equal( app.cell_answer([ 0, 0 ]), false )

			app.answers( true )
			$mol_assert_equal( app.cell_answer([ 0, 0 ]), true )

		},

	})

}

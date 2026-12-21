namespace $ {

	const words = [
		'КАВАЙ', 'ВАЙФУ', 'ОТАКУ', 'АНИМЕ', 'МАНГА', 'ЦУНДЕРЕ', 'ЯНДЕРЕ', 'СЁНЭН', 'ЧИБИ', 'ТЯН',
		'КРИНЖ', 'РОФЛ', 'ВАЙБ', 'ИМБА', 'ХАЙП', 'ЧИЛЛ', 'ЖИЗА', 'КРАШ', 'ФЛЕКС', 'СКУФ',
		'АБОБА', 'БРО', 'АУФ', 'ПИКМИ', 'БУГУРТ', 'ПАДИК', 'ТУСНЯ', 'ПРИКОЛ', 'ТОКСИТЬ', 'ЖИЗНЬ',
		'КЕК', 'ЛОЛ', 'ХАЙ', 'ЧЕЛ', 'КУН', 'ИЗИ', 'НУБ', 'БАН', 'ЛАЙК', 'НАРУТО',
	]

	function check( grid: ReturnType< typeof $bog_filword_grid > ) {

		const covered = grid.placed.flatMap( item => item.cells )

		$mol_assert_equal( covered.length, grid.cells.length )
		$mol_assert_equal( [ ... covered ].sort( ( a, b )=> a - b ).join(), grid.cells.join() )
		$mol_assert_equal( new Set( grid.placed.map( item => item.word ) ).size, grid.placed.length )

		for( const { word, cells } of grid.placed ) {
			$mol_assert_equal( cells.map( cell => grid.letters[ cell ] ).join( '' ), word )
			for( let index = 1; index < cells.length; ++index ) {
				$mol_assert_ok( $bog_filword_grid_near( cells[ index - 1 ], grid.size ).includes( cells[ index ] ) )
			}
		}

	}

	$mol_test({

		'square is fully covered by snakes of words'() {
			check( $bog_filword_grid( words, 8 ) )
		},

		'shape is fully covered and outside stays empty'() {

			const cells = $bog_filword_shape( 'heart', 9 )
			const grid = $bog_filword_grid( words, 9, cells )

			check( grid )
			$mol_assert_equal( grid.letters.filter( Boolean ).length, cells.length )

		},

		'parts counts connected areas'() {
			$mol_assert_equal( $bog_filword_grid_parts( new Set([ 0, 1, 3 ]), 2 ).join(), '3' )
			$mol_assert_equal( $bog_filword_grid_parts( new Set([ 0, 3 ]), 2 ).join(), '1,1' )
		},

		'too few words fail loudly'() {
			$mol_assert_fail( ()=> $bog_filword_grid( [ 'КЕК', 'ЛОЛ' ], 4 ), 'Слов не хватает на такую сетку' )
		},

	})

}

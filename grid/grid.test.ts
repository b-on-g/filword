namespace $ {

	const words = [
		'КАВАЙ', 'ВАЙФУ', 'ОТАКУ', 'АНИМЕ', 'МАНГА', 'НЯ', 'ЦУНДЕРЕ', 'ЯНДЕРЕ', 'СЁНЭН', 'ЧИБИ',
		'КРИНЖ', 'РОФЛ', 'ВАЙБ', 'ИМБА', 'ХАЙП', 'ЧИЛЛ', 'ЖИЗА', 'КРАШ', 'ФЛЕКС', 'СКУФ',
		'АБОБА', 'БРО', 'АУФ', 'ПИКМИ', 'БУГУРТ', 'ПАДИК', 'ТУСНЯ', 'ПРИКОЛ', 'ТОКСИТЬ', 'ЖИЗНЬ',
		'КЕК', 'ЛОЛ', 'ХАЙ', 'ЧЕЛ', 'ТЯН', 'КУН', 'ИЗИ', 'НУБ', 'БАН', 'ЛАЙК',
	]

	$mol_test({

		'path visits every cell once through neighbours'() {

			const size = 7
			const path = $bog_filword_grid_path( size )

			$mol_assert_equal( new Set( path ).size, size * size )

			for( let index = 1; index < path.length; ++index ) {
				$mol_assert_ok( $bog_filword_grid_near( path[ index - 1 ], size ).includes( path[ index ] ) )
			}

		},

		'cut sums up to total within stock'() {

			const stock = new Map([ [ 3, 2 ], [ 5, 4 ] ])
			const cut = $bog_filword_grid_cut( 16, stock )!

			$mol_assert_equal( cut.reduce( ( sum, len )=> sum + len, 0 ), 16 )
			$mol_assert_equal( cut.filter( len => len === 3 ).length, 2 )
			$mol_assert_equal( $bog_filword_grid_cut( 7, stock ), null )

		},

		'every word reads along a snake of neighbours'() {

			const grid = $bog_filword_grid( words, 8 )
			const covered = grid.placed.flatMap( item => item.cells )

			$mol_assert_equal( new Set( covered ).size, 64 )
			$mol_assert_equal( covered.length, 64 )
			$mol_assert_equal( new Set( grid.placed.map( item => item.word ) ).size, grid.placed.length )

			for( const { word, cells } of grid.placed ) {
				$mol_assert_equal( cells.map( cell => grid.letters[ cell ] ).join( '' ), word )
				for( let index = 1; index < cells.length; ++index ) {
					$mol_assert_ok( $bog_filword_grid_near( cells[ index - 1 ], 8 ).includes( cells[ index ] ) )
				}
			}

		},

		'too few words fail loudly'() {
			$mol_assert_fail( ()=> $bog_filword_grid( [ 'КЕК', 'ЛОЛ' ], 4 ), 'Слов не хватает на такую сетку' )
		},

	})

}

namespace $ {

	function make( $: $ ) {

		$.$mol_state_arg.dict({})

		$bog_filword_words_mock( $, {
			'/api/animes?order=popularity&limit=50': [ { id: 20, russian: 'Наруто', name: 'Naruto' } ],
			'/api/animes/20': { russian: 'Наруто', name: 'Naruto', franchise: null },
			'/api/animes/20/roles': [
				{ roles: [ 'Main' ], character: { russian: 'Наруто Узумаки' } },
				{ roles: [ 'Main' ], character: { russian: 'Саске Учиха' } },
				{ roles: [ 'Supporting' ], character: { russian: 'Какаши Хатакэ' } },
			],
			'/api/animes/269': { russian: 'Блич', name: 'Bleach', franchise: null },
			'/api/animes/269/roles': [
				{ roles: [ 'Main' ], character: { russian: 'Ичиго Куросаки' } },
				{ roles: [ 'Main' ], character: { russian: 'Рукия Кучики' } },
			],
		} )

		return $$.$bog_filword_app.make({ $ })
	}

	$mol_test({

		'square grid of chosen side is full of listed words'( $ ) {

			const app = make( $ )
			app.size( 7 )

			$mol_assert_equal( app.rows().length, 7 )
			$mol_assert_equal( app.cells( 0 ).length, 7 )

			const letters = app.rows().flatMap( ( _, row )=> app.cells( row ).map( ( _, col )=> app.letter([ row, col ]) ) )
			$mol_assert_equal( letters.filter( Boolean ).length, 49 )
			$mol_assert_equal( app.words().join( '' ).length, 49 )
			$mol_assert_equal( app.word_list().length, app.words().length )

		},

		'side is clamped'( $ ) {

			const app = make( $ )

			app.size( 100 )
			$mol_assert_equal( app.side_count(), 20 )

			app.size( NaN )
			$mol_assert_equal( app.side_count(), 10 )

		},

		'circle leaves corners void'( $ ) {

			const app = make( $ )
			app.shape( 'circle' )
			app.size( 10 )

			$mol_assert_ok( app.cell_void([ 0, 0 ]) )
			$mol_assert_not( app.cell_void([ 5, 5 ]) )
			$mol_assert_equal( app.words().join( '' ).length, $bog_filword_shape( 'circle', 10 ).length )

		},

		'fandom select shows only for fandom topic and puts heroes first'( $ ) {

			const app = make( $ )
			$mol_assert_not( app.controls().includes( app.Fandom() ) )

			app.topic( 'fandom' )
			app.size( 5 )

			$mol_assert_ok( app.controls().includes( app.Fandom() ) )
			$mol_assert_like( app.fandom_dictionary(), { 20: 'Наруто' } )
			$mol_assert_equal( app.pool().slice( 0, 6 ).sort().join(), 'КАКАШИ,НАРУТО,САСКЕ,УЗУМАКИ,УЧИХА,ХАТАКЭ' )

		},

		'several fandoms take turns and keep titles'( $ ) {

			const app = make( $ )
			app.topic( 'fandom' )
			app.fandoms([ '20', '269' ])

			$mol_assert_equal( $.$mol_state_arg.value( 'fandoms' ), '20,269' )
			$mol_assert_like( app.fandom_dictionary(), { 20: 'Наруто', 269: 'Блич' } )

			const naruto = new Set([ 'НАРУТО', 'УЗУМАКИ', 'САСКЕ', 'УЧИХА', 'КАКАШИ', 'ХАТАКЭ' ])
			const head = app.pool().slice( 0, 8 )
			$mol_assert_equal( head.filter( word => naruto.has( word ) ).length, 4 )
			$mol_assert_equal( head.slice( 0, 2 ).filter( word => naruto.has( word ) ).length, 1 )

			app.fandoms([])
			$mol_assert_equal( app.fandoms().length, 0 )
			$mol_assert_equal( app.pool().length, $.$bog_filword_words.anime().length )

		},

		'cat has ears'( $ ) {

			const app = make( $ )
			app.shape( 'cat' )
			app.size( 14 )

			$mol_assert_ok( app.cell_void([ 0, 7 ]) )
			$mol_assert_not( app.cell_void([ 1, 2 ]) )
			$mol_assert_not( app.cell_void([ 8, 7 ]) )

		},

		'shuffle builds another field'( $ ) {

			const app = make( $ )
			const before = app.field()

			app.shuffle()

			$mol_assert_unique( app.field(), before )

		},

		'settings live in url'( $ ) {

			const app = make( $ )

			app.topic( 'anime' )
			app.shape( 'star' )
			app.size( 12 )
			$mol_assert_equal( $.$mol_state_arg.value( 'topic' ), 'anime' )
			$mol_assert_equal( $.$mol_state_arg.value( 'shape' ), 'star' )
			$mol_assert_equal( $.$mol_state_arg.value( 'size' ), '12' )

			$.$mol_state_arg.value( 'shape', 'blob' )
			$mol_assert_equal( app.shape_cells().length, 144 )

			$.$mol_state_arg.dict({})

		},

		'answers paint only letters'( $ ) {

			const app = make( $ )
			app.shape( 'circle' )

			$mol_assert_not( app.cell_answer([ 5, 5 ]) )

			app.answers( true )
			$mol_assert_ok( app.cell_answer([ 5, 5 ]) )
			$mol_assert_not( app.cell_answer([ 0, 0 ]) )

		},

	})

}

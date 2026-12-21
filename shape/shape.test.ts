namespace $ {

	$mol_test({

		'square takes every cell'() {
			$mol_assert_equal( $bog_filword_shape( 'square', 5 ).length, 25 )
		},

		'every shape is one connected area inside the grid'() {

			for( const name of Object.keys( $bog_filword_shape_all ) as $bog_filword_shape_name[] ) {

				const cells = $bog_filword_shape( name, 12 )

				$mol_assert_ok( cells.length > 30 )
				$mol_assert_ok( cells.every( cell => cell >= 0 && cell < 144 ) )
				$mol_assert_equal( $bog_filword_grid_parts( new Set( cells ), 12 ).length, 1 )

			}

		},

		'circle leaves corners empty'() {
			const cells = $bog_filword_shape( 'circle', 10 )
			$mol_assert_not( cells.includes( 0 ) )
			$mol_assert_ok( cells.includes( 55 ) )
		},

	})

}

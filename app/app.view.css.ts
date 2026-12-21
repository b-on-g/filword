namespace $.$$ {

	const { rem } = $mol_style_unit

	$mol_style_define( $bog_filword_app, {

		Tools: {
			flex: { wrap: 'wrap' },
		},

		Sheet: {
			flex: { direction: 'column' },
			align: { items: 'center' },
			gap: $mol_gap.block,
			padding: $mol_gap.block,
		},

		Grid: {
			flex: { direction: 'column' },
			border: {
				top: { width: '2px', style: 'solid', color: $mol_theme.text },
				left: { width: '2px', style: 'solid', color: $mol_theme.text },
			},
		},

		Cell: {
			width: rem( 2.75 ),
			height: rem( 2.75 ),
			justify: { content: 'center' },
			align: { items: 'center' },
			font: { size: rem( 1.5 ), weight: 'bold' },
			border: {
				right: { width: '1px', style: 'solid', color: $mol_theme.text },
				bottom: { width: '1px', style: 'solid', color: $mol_theme.text },
			},
			'@': {
				bog_filword_app_answer: {
					true: {
						background: { color: 'hsl( var(--bog_filword_app_hue), 80%, 75% )' },
						color: '#000000',
					},
				},
			},
		},

		Words: {
			flex: { wrap: 'wrap' },
			justify: { content: 'center' },
			gap: $mol_gap.space,
			maxWidth: rem( 40 ),
		},

		Word: {
			padding: $mol_gap.space,
			font: { size: rem( 1.25 ) },
		},

	} )

}

namespace $.$$ {

	const { rem } = $mol_style_unit

	const line = { width: '1px', style: 'solid', color: $mol_theme.text } as const

	$mol_style_define( $bog_filword_app, {

		Tools: {
			flex: { wrap: 'wrap' },
		},

		Controls: {
			flex: { wrap: 'wrap' },
			justify: { content: 'center' },
			align: { items: 'center' },
			gap: $mol_gap.space,
			padding: $mol_gap.block,
		},

		Shape: {
			font: { size: rem( 1.25 ) },
		},

		Size_box: {
			align: { items: 'center' },
			gap: $mol_gap.space,
		},

		Sheet: {
			flex: { direction: 'column' },
			align: { items: 'center' },
			gap: $mol_gap.block,
			padding: $mol_gap.block,
		},

		Grid: {
			flex: { direction: 'column' },
			padding: { top: '1px', left: '1px' },
		},

		Cell: {
			justify: { content: 'center' },
			align: { items: 'center' },
			font: { weight: 'bold' },
			border: { top: line, right: line, bottom: line, left: line },
			margin: { top: '-1px', left: '-1px' },
			'@': {
				bog_filword_app_void: {
					true: {
						visibility: 'hidden',
					},
				},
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
			maxWidth: rem( 42 ),
		},

		Word: {
			padding: $mol_gap.space,
			font: { size: rem( 1.25 ) },
		},

	} )

}

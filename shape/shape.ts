namespace $ {

	const star = Array.from( { length: 10 }, ( _, index )=> {
		const angle = Math.PI * index / 5
		const radius = index % 2 ? .48 : 1.02
		return [ radius * Math.sin( angle ), .1 - radius * Math.cos( angle ) ] as const
	} )

	const ear_left = [ [ -.78, -1.02 ], [ -.88, .1 ], [ -.15, -.25 ] ] as const
	const ear_right = ear_left.map( ([ x, y ])=> [ -x, y ] as const )

	function inside( poly: readonly ( readonly [ number, number ] )[], x: number, y: number ) {

		let hit = false

		for( let i = 0, j = poly.length - 1; i < poly.length; j = i++ ) {
			const [ xi, yi ] = poly[ i ]
			const [ xj, yj ] = poly[ j ]
			if( ( yi > y ) !== ( yj > y ) && x < ( xj - xi ) * ( y - yi ) / ( yj - yi ) + xi ) hit = !hit
		}

		return hit
	}

	export const $bog_filword_shape_all = {
		square: ()=> true,
		circle: ( x: number, y: number )=> x * x + y * y <= 1,
		heart: ( x: number, y: number )=> Math.hypot( x + .5, y + .45 ) <= .52
			|| Math.hypot( x - .5, y + .45 ) <= .52
			|| ( y >= -.45 && Math.abs( x ) <= ( 1 - y ) * .69 ),
		diamond: ( x: number, y: number )=> Math.abs( x ) + Math.abs( y ) <= 1.05,
		cross: ( x: number, y: number )=> Math.abs( x ) <= .36 || Math.abs( y ) <= .36,
		triangle: ( x: number, y: number )=> Math.abs( x ) <= ( y + 1 ) / 2 + .05,
		star: ( x: number, y: number )=> inside( star, x, y ),
		cat: ( x: number, y: number )=> ( x / .95 ) ** 2 + ( ( y - .28 ) / .72 ) ** 2 <= 1
			|| inside( ear_left, x, y )
			|| inside( ear_right, x, y ),
	}

	export type $bog_filword_shape_name = keyof typeof $bog_filword_shape_all

	export function $bog_filword_shape( name: $bog_filword_shape_name, size: number ) {

		const test = $bog_filword_shape_all[ name ]
		const cells = new Set< number >()

		for( let row = 0; row < size; ++row ) {
			for( let col = 0; col < size; ++col ) {
				if( test( ( col + .5 ) / size * 2 - 1, ( row + .5 ) / size * 2 - 1 ) ) cells.add( row * size + col )
			}
		}

		let best = [] as number[]
		const seen = new Set< number >()

		for( const cell of cells ) {

			if( seen.has( cell ) ) continue

			const part = [ cell ]
			seen.add( cell )

			for( let index = 0; index < part.length; ++index ) {
				for( const next of $bog_filword_grid_near( part[ index ], size ) ) {
					if( !cells.has( next ) || seen.has( next ) ) continue
					seen.add( next )
					part.push( next )
				}
			}

			if( part.length > best.length ) best = part
		}

		return best.sort( ( a, b )=> a - b )
	}

}
